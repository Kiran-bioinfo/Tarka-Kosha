/*
 * TARKAKOSHA (ತರ್ಕಕೋಶ) v5 - Embedded Mathematical Brain + Multiplayer Referee
 * Hardware: Arduino Uno + 16x2 I2C LCD (0x27) + 4x4 Keypad (D2-D9) + Buzzer (D10)
 * Memory Optimized: All question templates stored in PROGMEM (Flash)
 */

#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Keypad.h>
#include <EEPROM.h>
#include <avr/pgmspace.h>

// -------------------- HARDWARE CONFIGURATION --------------------
LiquidCrystal_I2C lcd(0x27, 16, 2);

const byte ROWS = 4;
const byte COLS = 4;
char keys[ROWS][COLS] = {
  {'1', '2', '3', 'A'},
  {'4', '5', '6', 'B'},
  {'7', '8', '9', 'C'},
  {'*', '0', '#', 'D'}
};
byte rowPins[ROWS] = {9, 8, 7, 6};
byte colPins[COLS] = {5, 4, 3, 2};
Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);

const int BUZZER_PIN = 10;

// -------------------- GAME & SESSION STATE --------------------
enum GameState {
  STATE_BOOT,
  STATE_CLASS_SELECT,
  STATE_PLAYING,
  STATE_FEEDBACK,
  STATE_RESULT,
  STATE_MULTIPLAYER
};

GameState currentState = STATE_BOOT;

int selectedClass = 7;          // 1 to 12
int questionsPerSession = 5;
int currentQIndex = 0;
int sessionScore = 0;
int streakCount = 0;
bool soundEnabled = true;
bool cheatActive = false;
bool hintUsedThisQ = false;

// Cheat sequence buffer (# + 1729)
bool cheatListening = false;
char cheatBuf[5];
byte cheatPos = 0;

// Custom question override (sent from Laptop Editor)
bool hasCustomQ = false;
char customScene[10];
char customQText[96];
long customAnswer = 0;
char customHint[56];
char customWhy[64];

// Active Question Data
char sceneType[10];
int sceneParamA = 0;
int sceneParamB = 0;
char qText[96];
char lcdShortQ[17];
long correctAnswer = 0;
char hintText[56];
char whyText[64];

// Input & Timer
char inputBuf[10];
byte inputLen = 0;
unsigned long questionStartMs = 0;
unsigned long questionDurationMs = 25000;
int lastSentSec = -1;
unsigned long feedbackStartMs = 0;
bool lastAnswerCorrect = false;

// Anti-repeat history across players
long recentAnswers[12];
byte recentIdx = 0;
byte sceneOrder[5] = {0, 1, 2, 3, 4};

// Serial receive buffer
char serialLine[140];
byte serialPos = 0;

// -------------------- SOUND & LCD HELPERS --------------------
void playTone(int freq, int dur) {
  if (!soundEnabled) return;
  tone(BUZZER_PIN, freq, dur);
}

void playBootJingle() {
  if (!soundEnabled) return;
  int notes[] = {523, 659, 784, 1047};
  for (int i = 0; i < 4; i++) {
    tone(BUZZER_PIN, notes[i], 90);
    delay(110);
  }
}

void playCorrectSound() {
  if (!soundEnabled) return;
  tone(BUZZER_PIN, 784, 90);
  delay(100);
  tone(BUZZER_PIN, 1047, 150);
}

void playWrongSound() {
  if (!soundEnabled) return;
  tone(BUZZER_PIN, 240, 160);
  delay(180);
  tone(BUZZER_PIN, 180, 220);
}

void playCrashSound() {
  if (!soundEnabled) return;
  for (int f = 600; f >= 140; f -= 65) {
    tone(BUZZER_PIN, f, 45);
    delay(50);
  }
}

void lcdPrint16(byte row, const char* text) {
  char line[17];
  byte i = 0;
  while (i < 16 && text[i] != '\0') {
    line[i] = text[i];
    i++;
  }
  while (i < 16) {
    line[i++] = ' ';
  }
  line[16] = '\0';
  lcd.setCursor(0, row);
  lcd.print(line);
}

void lcdPrint16_P(byte row, PGM_P text) {
  char buf[17];
  strncpy_P(buf, text, 16);
  buf[16] = '\0';
  lcdPrint16(row, buf);
}

int getClassBestScore(int cls) {
  int addr = 30 + (cls - 1) * 2;
  int val = 0;
  EEPROM.get(addr, val);
  if (val < 0 || val > 9999) return 0;
  return val;
}

void saveClassBestScore(int cls, int score) {
  int best = getClassBestScore(cls);
  if (score > best) {
    int addr = 30 + (cls - 1) * 2;
    EEPROM.put(addr, score);
  }
}

bool isDuplicateAnswer(long ans) {
  for (byte i = 0; i < 12; i++) {
    if (recentAnswers[i] == ans) return true;
  }
  return false;
}

void recordAnswer(long ans) {
  recentAnswers[recentIdx] = ans;
  recentIdx = (recentIdx + 1) % 12;
}

void shuffleSceneOrder() {
  for (byte i = 0; i < 5; i++) sceneOrder[i] = i;
  for (byte i = 4; i > 0; i--) {
    byte j = random(0, i + 1);
    byte tmp = sceneOrder[i];
    sceneOrder[i] = sceneOrder[j];
    sceneOrder[j] = tmp;
  }
}

// -------------------- SCENARIO GENERATOR (CLASS 1-12) --------------------
void generateScenarioForClass(int cls, byte sceneSlot) {
  if (hasCustomQ) {
    strcpy(sceneType, customScene);
    strcpy(qText, customQText);
    correctAnswer = customAnswer;
    strcpy(hintText, customHint);
    strcpy(whyText, customWhy);
    sceneParamA = 10;
    sceneParamB = 5;
    strcpy_P(lcdShortQ, PSTR("Custom Q Ans=?"));
    hasCustomQ = false;
    return;
  }

  int band = (cls - 1) / 2;
  int attempts = 0;

  do {
    attempts++;
    long a, b, c;

    switch (sceneSlot) {
      case 0: // -------- SCENE 1: SHOP --------
        strcpy_P(sceneType, PSTR("SHOP"));
        if (band == 0) {
          a = random(3, 12); b = random(2, 9);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a + b;
          snprintf_P(qText, 96, PSTR("Basket has %ld mangoes. Farmer adds %ld more. Total mangoes?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("Shop: %ld+%ld=?"), a, b);
          snprintf_P(hintText, 56, PSTR("Count forward %ld steps from %ld"), b, a);
          snprintf_P(whyText, 64, PSTR("%ld + %ld = %ld mangoes in the basket."), a, b, correctAnswer);
        } else if (band == 1) {
          a = random(4, 10); b = random(5, 15);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a * b;
          snprintf_P(qText, 96, PSTR("Buying %ld notebooks at Rs.%ld each. Total bill in Rs?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("%ld books x Rs%ld"), a, b);
          snprintf_P(hintText, 56, PSTR("Multiply items (%ld) by price (%ld)"), a, b);
          snprintf_P(whyText, 64, PSTR("%ld x %ld = Rs.%ld total cost."), a, b, correctAnswer);
        } else if (band == 2) {
          int pcts[] = {10, 20, 25, 50};
          b = pcts[random(0, 4)];
          a = random(2, 10) * 100;
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a - (a * b / 100);
          snprintf_P(qText, 96, PSTR("Jacket marked Rs.%ld has %ld%% festival discount. Final price?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("Rs%ld - %ld%% off"), a, b);
          snprintf_P(hintText, 56, PSTR("Find %ld%% of %ld and subtract from %ld"), b, a, a);
          snprintf_P(whyText, 64, PSTR("%ld%% of %ld is %ld; %ld - %ld = %ld."), b, a, (a*b/100), a, (a*b/100), correctAnswer);
        } else if (band == 3) {
          a = random(4, 15) * 50;
          int profPct = random(1, 5) * 10;
          b = a + (a * profPct / 100);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = profPct;
          snprintf_P(qText, 96, PSTR("Trader buys item for Rs.%ld and sells for Rs.%ld. Profit %%?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("CP:%ld SP:%ld P%%?"), a, b);
          strcpy_P(hintText, PSTR("Profit%% = ((SP - CP) / CP) x 100"));
          snprintf_P(whyText, 64, PSTR("Gain=%ld on CP=%ld -> (%ld/%ld)x100 = %ld%%."), b-a, a, b-a, a, correctAnswer);
        } else if (band == 4) {
          a = random(2, 8) * 500;
          b = 10;
          sceneParamA = a; sceneParamB = 2;
          correctAnswer = a + (a * b * 2) / 100;
          snprintf_P(qText, 96, PSTR("Rs.%ld deposited at 10%% simple interest for 2 yrs. Final amount?"), a);
          snprintf_P(lcdShortQ, 17, PSTR("P:%ld 10%% 2yr"), a);
          strcpy_P(hintText, PSTR("SI = (P x R x T)/100, then add P"));
          snprintf_P(whyText, 64, PSTR("SI = %ld, Amount = %ld + %ld = %ld."), (a*20/100), a, (a*20/100), correctAnswer);
        } else {
          a = random(10, 30) * 10;
          b = 20;
          c = 5;
          sceneParamA = a; sceneParamB = b;
          correctAnswer = (c * (2 * a + (c - 1) * b)) / 2;
          snprintf_P(qText, 96, PSTR("Savings start at Rs.%ld on Day 1, rising Rs.%ld/day. Total in 5 days?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("AP a=%ld d=%ld S5"), a, b);
          strcpy_P(hintText, PSTR("Use AP sum: S_n = n/2 * [2a + (n-1)d]"));
          snprintf_P(whyText, 64, PSTR("S5 = 5/2 * [%ld + 80] = %ld."), 2*a, correctAnswer);
        }
        break;

      case 1: // -------- SCENE 2: TANK --------
        strcpy_P(sceneType, PSTR("TANK"));
        if (band == 0) {
          a = random(10, 20); b = random(3, 9);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a - b;
          snprintf_P(qText, 96, PSTR("Tank holds %ld buckets. %ld buckets used for garden. Buckets left?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("Tank: %ld - %ld=?"), a, b);
          snprintf_P(hintText, 56, PSTR("Subtract used (%ld) from total (%ld)"), b, a);
          snprintf_P(whyText, 64, PSTR("%ld - %ld = %ld buckets remaining."), a, b, correctAnswer);
        } else if (band == 1) {
          a = random(4, 12); b = random(5, 10);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a * b;
          snprintf_P(qText, 96, PSTR("Tap pours %ld litres/min into an empty tank. Litres after %ld mins?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("%ld L/m x %ld min"), a, b);
          strcpy_P(hintText, PSTR("Volume = Flow rate x Time"));
          snprintf_P(whyText, 64, PSTR("%ld litres/min x %ld min = %ld litres."), a, b, correctAnswer);
        } else if (band == 2) {
          a = random(3, 9) * 40;
          b = 75;
          sceneParamA = a; sceneParamB = b;
          correctAnswer = (a * 3) / 4;
          snprintf_P(qText, 96, PSTR("A %ldL water tank is 3/4 full. How many litres of water inside?"), a);
          snprintf_P(lcdShortQ, 17, PSTR("3/4 of %ldL tank"), a);
          snprintf_P(hintText, 56, PSTR("Divide %ld by 4, then multiply by 3"), a);
          snprintf_P(whyText, 64, PSTR("(3/4) x %ld = %ld litres."), a, correctAnswer);
        } else if (band == 3) {
          a = random(2, 6) * 5;
          b = random(1, a / 5) * 5;
          c = random(4, 10);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = (a - b) * c;
          snprintf_P(qText, 96, PSTR("Pipe fills %ldL/m while leak drains %ldL/m. Net water in %ld mins?"), a, b, c);
          snprintf_P(lcdShortQ, 17, PSTR("+%ld -%ld L/m %ldm"), a, b, c);
          snprintf_P(hintText, 56, PSTR("Net fill rate = (%ld - %ld) L/min"), a, b);
          snprintf_P(whyText, 64, PSTR("Net %ld L/min x %ld mins = %ld litres."), a-b, c, correctAnswer);
        } else if (band == 4) {
          a = random(2, 7);
          b = 7;
          sceneParamA = a; sceneParamB = b;
          correctAnswer = 22 * a * a;
          snprintf_P(qText, 96, PSTR("Cylindrical drum radius %ldm, height 7m (pi=22/7). Volume in m3?"), a);
          snprintf_P(lcdShortQ, 17, PSTR("Cyl r=%ld h=7 Vol"), a);
          strcpy_P(hintText, PSTR("V = pi * r^2 * h = (22/7) * r^2 * 7"));
          snprintf_P(whyText, 64, PSTR("7 cancels: 22 x %ld^2 = %ld cubic meters."), a, correctAnswer);
        } else {
          a = random(2, 6);
          b = random(2, 5);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = 2 * a * b + 3;
          snprintf_P(qText, 96, PSTR("Tank volume V(t) = %ldt^2 + 3t. Flow rate dV/dt at t = %ld sec?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("d/dt(%ldt^2+3t)@%ld"), a, b);
          snprintf_P(hintText, 56, PSTR("Derivative dV/dt = %ldt + 3"), 2*a);
          snprintf_P(whyText, 64, PSTR("V'(t) = %ldt + 3 -> at t=%ld, rate = %ld."), 2*a, b, correctAnswer);
        }
        break;

      case 2: // -------- SCENE 3: CRICKET --------
        strcpy_P(sceneType, PSTR("CRICKET"));
        if (band == 0) {
          a = random(6, 15); b = random(4, 10);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a - b;
          snprintf_P(qText, 96, PSTR("Team needs %ld runs to win. Batter hits %ld runs. Runs still needed?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("Need %ld, hit %ld"), a, b);
          snprintf_P(hintText, 56, PSTR("Subtract scored (%ld) from target (%ld)"), b, a);
          snprintf_P(whyText, 64, PSTR("%ld - %ld = %ld runs needed."), a, b, correctAnswer);
        } else if (band == 1) {
          a = random(3, 8); b = random(2, 6);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a * 4 + b * 6;
          snprintf_P(qText, 96, PSTR("Batter hits %ld fours and %ld sixes in an over. Total boundary runs?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("%ldx4 + %ldx6 runs"), a, b);
          snprintf_P(hintText, 56, PSTR("(%ld x 4) + (%ld x 6)"), a, b);
          snprintf_P(whyText, 64, PSTR("%ld + %ld = %ld boundary runs."), a*4, b*6, correctAnswer);
        } else if (band == 2) {
          a = random(25, 55);
          b = 4;
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a * b;
          snprintf_P(qText, 96, PSTR("Batter averages %ld runs across %ld innings. Total runs scored?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("Avg %ld in %ld inn"), a, b);
          strcpy_P(hintText, PSTR("Total Runs = Average x Innings"));
          snprintf_P(whyText, 64, PSTR("%ld x %ld = %ld total runs."), a, b, correctAnswer);
        } else if (band == 3) {
          a = random(7, 13);
          b = random(4, 9);
          c = random(40, 90);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = c + a * b;
          snprintf_P(qText, 96, PSTR("Score is %ld. Team needs %ld runs/over in last %ld overs. Target score?"), c, a, b);
          snprintf_P(lcdShortQ, 17, PSTR("%ld + %ldx%ld target"), c, a, b);
          snprintf_P(hintText, 56, PSTR("Add (%ld x %ld) to current score %ld"), a, b, c);
          snprintf_P(whyText, 64, PSTR("%ld + %ld = %ld target."), c, a*b, correctAnswer);
        } else if (band == 4) {
          a = random(4, 10);
          b = random(2, 8);
          long sum4 = a * 5 - b;
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a;
          snprintf_P(qText, 96, PSTR("4 match scores total %ld. 5th match adds %ld runs. New 5-match mean?"), sum4, b);
          snprintf_P(lcdShortQ, 17, PSTR("Sum:%ld +%ld Mean?"), sum4, b);
          snprintf_P(hintText, 56, PSTR("Add all 5 scores (%ld) and divide by 5"), sum4 + b);
          snprintf_P(whyText, 64, PSTR("(%ld + %ld) / 5 = %ld."), sum4, b, correctAnswer);
        } else {
          a = random(5, 9);
          b = 3;
          sceneParamA = a; sceneParamB = b;
          correctAnswer = (a * (a - 1) * (a - 2)) / 6;
          snprintf_P(qText, 96, PSTR("Selectors pick 3 bowlers from %ld squad players. How many combinations?"), a);
          snprintf_P(lcdShortQ, 17, PSTR("Ways: %ldC3 squad"), a);
          snprintf_P(hintText, 56, PSTR("Use nCr = (%ld x %ld x %ld) / 6"), a, a-1, a-2);
          snprintf_P(whyText, 64, PSTR("%ldC3 = %ld possible bowling trios."), a, correctAnswer);
        }
        break;

      case 3: // -------- SCENE 4: TRAIN --------
        strcpy_P(sceneType, PSTR("TRAIN"));
        if (band == 0) {
          a = random(2, 8); b = random(3, 9);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a + b;
          snprintf_P(qText, 96, PSTR("Train has %ld red coaches and %ld blue coaches. Total coaches?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("Train: %ld+%ld=?"), a, b);
          snprintf_P(hintText, 56, PSTR("Add %ld and %ld together"), a, b);
          snprintf_P(whyText, 64, PSTR("%ld + %ld = %ld coaches."), a, b, correctAnswer);
        } else if (band == 1) {
          a = random(30, 70); b = random(2, 6);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a * b;
          snprintf_P(qText, 96, PSTR("Express train runs at %ld km/h for %ld hours. Distance covered (km)?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("%ldkm/h x %ld hrs"), a, b);
          strcpy_P(hintText, PSTR("Distance = Speed x Time"));
          snprintf_P(whyText, 64, PSTR("%ld km/h x %ld h = %ld km."), a, b, correctAnswer);
        } else if (band == 2) {
          a = random(2, 6) * 36;
          sceneParamA = a; sceneParamB = 5;
          correctAnswer = (a * 5) / 18;
          snprintf_P(qText, 96, PSTR("Metro speed is %ld km/h. Convert this speed into meters/second (m/s)?"), a);
          snprintf_P(lcdShortQ, 17, PSTR("%ld km/h -> m/s"), a);
          strcpy_P(hintText, PSTR("Multiply km/h by 5/18"));
          snprintf_P(whyText, 64, PSTR("%ld x (5/18) = %ld m/s."), a, correctAnswer);
        } else if (band == 3) {
          a = random(2, 6); b = random(3, 7);
          c = random(10, 25);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a * c;
          snprintf_P(qText, 96, PSTR("Express & Local speeds are in ratio %ld:%ld. Local is %ld km/h. Express?"), a, b, b * c);
          snprintf_P(lcdShortQ, 17, PSTR("Ratio %ld:%ld L=%ld"), a, b, b*c);
          snprintf_P(hintText, 56, PSTR("1 part = %ld / %ld = %ld km/h"), b*c, b, c);
          snprintf_P(whyText, 64, PSTR("1 part = %ld -> Express = %ld x %ld = %ld km/h."), c, a, c, correctAnswer);
        } else if (band == 4) {
          c = random(2, 8);
          a = 3 * c; b = 4 * c;
          sceneParamA = a; sceneParamB = b;
          correctAnswer = 5 * c;
          snprintf_P(qText, 96, PSTR("Track goes %ld km East then %ld km North. Shortest straight distance?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("East %ld North %ld"), a, b);
          snprintf_P(hintText, 56, PSTR("Pythagoras: sqrt(%ld^2 + %ld^2)"), a, b);
          snprintf_P(whyText, 64, PSTR("3-4-5 triangle x %ld -> Hypotenuse = %ld km."), c, correctAnswer);
        } else {
          a = random(30, 60); b = random(40, 80);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = a + b;
          snprintf_P(qText, 96, PSTR("Two trains approach at %ld km/h & %ld km/h. Relative closing speed?"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("RelSpd %ld & %ld"), a, b);
          strcpy_P(hintText, PSTR("Opposite directions: add both speeds"));
          snprintf_P(whyText, 64, PSTR("%ld + %ld = %ld km/h closing speed."), a, b, correctAnswer);
        }
        break;

      default: // -------- SCENE 5: ROCKET --------
        strcpy_P(sceneType, PSTR("ROCKET"));
        if (band == 0) {
          a = random(2, 10);
          sceneParamA = a; sceneParamB = 2;
          correctAnswer = a * 2;
          snprintf_P(qText, 96, PSTR("Rocket booster burns %ld fuel cells per stage. Fuel for 2 stages?"), a);
          snprintf_P(lcdShortQ, 17, PSTR("Double of %ld = ?"), a);
          snprintf_P(hintText, 56, PSTR("Double %ld (%ld + %ld)"), a, a, a);
          snprintf_P(whyText, 64, PSTR("%ld + %ld = %ld fuel cells."), a, a, correctAnswer);
        } else if (band == 1) {
          a = random(4, 15); b = random(15, 40);
          sceneParamA = a; sceneParamB = b;
          correctAnswer = b - a;
          snprintf_P(qText, 96, PSTR("Countdown puzzle: X + %ld = %ld. Find launch code X!"), a, b);
          snprintf_P(lcdShortQ, 17, PSTR("X + %ld = %ld"), a, b);
          snprintf_P(hintText, 56, PSTR("Subtract %ld from %ld"), a, b);
          snprintf_P(whyText, 64, PSTR("X = %ld - %ld = %ld."), b, a, correctAnswer);
        } else if (band == 2) {
          a = random(3, 12);
          sceneParamA = a; sceneParamB = a;
          correctAnswer = a * a;
          snprintf_P(qText, 96, PSTR("Solar panel is a %ldm x %ldm square grid. Total square meters area?"), a, a);
          snprintf_P(lcdShortQ, 17, PSTR("Square %ld x %ld"), a, a);
          strcpy_P(hintText, PSTR("Area of square = side x side"));
          snprintf_P(whyText, 64, PSTR("%ld^2 = %ld sq meters."), a, correctAnswer);
        } else if (band == 3) {
          a = random(2, 7); b = random(3, 12);
          long x = random(2, 10);
          c = a * x + b;
          sceneParamA = a; sceneParamB = b;
          correctAnswer = x;
          snprintf_P(qText, 96, PSTR("Thruster equation: %ldX + %ld = %ld. Solve for thrust X!"), a, b, c);
          snprintf_P(lcdShortQ, 17, PSTR("%ldX + %ld = %ld"), a, b, c);
          snprintf_P(hintText, 56, PSTR("First do %ld - %ld, then divide by %ld"), c, b, a);
          snprintf_P(whyText, 64, PSTR("%ldX = %ld -> X = %ld."), a, c-b, correctAnswer);
        } else if (band == 4) {
          b = random(1, 4);
          sceneParamA = 20; sceneParamB = b;
          correctAnswer = 20 * b - 5 * b * b;
          snprintf_P(qText, 96, PSTR("Probe height h(t) = 20t - 5t^2 meters. Height at t = %ld sec?"), b);
          snprintf_P(lcdShortQ, 17, PSTR("20t-5t^2 at t=%ld"), b);
          snprintf_P(hintText, 56, PSTR("Plug t=%ld into 20(%ld) - 5(%ld^2)"), b, b, b);
          snprintf_P(whyText, 64, PSTR("%ld - %ld = %ld meters."), 20*b, 5*b*b, correctAnswer);
        } else {
          if (random(0, 4) == 0) {
            sceneParamA = 12; sceneParamB = 10;
            correctAnswer = 1729;
            strcpy_P(qText, PSTR("Ramanujan Lock: Smallest number = sum of two cubes in 2 ways (1^3+12^3)?"));
            strcpy_P(lcdShortQ, PSTR("1^3 + 12^3 = ?"));
            strcpy_P(hintText, PSTR("Compute 1 + 1728 (also 9^3 + 10^3)"));
            strcpy_P(whyText, PSTR("1729: Hardy-Ramanujan Taxicab Number!"));
          } else {
            a = random(2, 6);
            sceneParamA = a; sceneParamB = 3;
            correctAnswer = a * a * a + a;
            snprintf_P(qText, 96, PSTR("Telemetry series f(n) = n^3 + n. Compute signal f(%ld)!"), a);
            snprintf_P(lcdShortQ, 17, PSTR("f(%ld) = n^3 + n"), a);
            snprintf_P(hintText, 56, PSTR("Cube %ld (%ld) and add %ld"), a, a*a*a, a);
            snprintf_P(whyText, 64, PSTR("%ld^3 + %ld = %ld + %ld = %ld."), a, a, a*a*a, a, correctAnswer);
          }
        }
        break;
    }
  } while (isDuplicateAnswer(correctAnswer) && attempts < 10);

  recordAnswer(correctAnswer);
}

// -------------------- SERIAL PROTOCOL EMITTERS --------------------
void sendStatePacket() {
  Serial.print(F("STATE:"));
  Serial.print((int)currentState);
  Serial.print(F("|CLS:"));
  Serial.print(selectedClass);
  Serial.print(F("|QIDX:"));
  Serial.print(currentQIndex + 1);
  Serial.print(F("/"));
  Serial.print(questionsPerSession);
  Serial.print(F("|SCORE:"));
  Serial.print(sessionScore);
  Serial.print(F("|BEST:"));
  Serial.print(getClassBestScore(selectedClass));
  Serial.print(F("|CHEAT:"));
  Serial.print(cheatActive ? 1 : 0);
  Serial.print(F("|SND:"));
  Serial.println(soundEnabled ? 1 : 0);
}

void sendQuestionPacket() {
  Serial.print(F("SCENE:"));
  Serial.print(sceneType);
  Serial.print(F("|PA:"));
  Serial.print(sceneParamA);
  Serial.print(F("|PB:"));
  Serial.print(sceneParamB);
  Serial.print(F("|CLS:"));
  Serial.print(selectedClass);
  Serial.print(F("|QNUM:"));
  Serial.print(currentQIndex + 1);
  Serial.print(F("/"));
  Serial.print(questionsPerSession);
  Serial.print(F("|DUR:"));
  Serial.print(questionDurationMs / 1000);
  Serial.print(F("|TEXT:"));
  Serial.println(qText);
}

void sendInputPacket() {
  Serial.print(F("INPUT:"));
  if (inputLen == 0) Serial.println(F("_"));
  else Serial.println(inputBuf);
}

// -------------------- STATE TRANSITIONS --------------------
void enterClassSelect() {
  currentState = STATE_CLASS_SELECT;
  inputLen = 0;
  inputBuf[0] = '\0';
  cheatListening = false;
  cheatPos = 0;

  char l1[17];
  snprintf_P(l1, 17, PSTR("TARKAKOSHA Cls%2d"), selectedClass);
  lcdPrint16(0, l1);
  lcdPrint16_P(1, PSTR("1-9,0,A,B  D:GO "));
  sendStatePacket();
}

void startNewSession(int cls) {
  selectedClass = constrain(cls, 1, 12);
  currentQIndex = 0;
  sessionScore = 0;
  streakCount = 0;
  shuffleSceneOrder();

  if (selectedClass <= 4) questionDurationMs = 40000UL;
  else if (selectedClass <= 8) questionDurationMs = 30000UL;
  else questionDurationMs = 25000UL;

  startNextQuestion();
}

void startNextQuestion() {
  currentState = STATE_PLAYING;
  inputLen = 0;
  inputBuf[0] = '\0';
  hintUsedThisQ = false;
  lastSentSec = -1;

  byte slot = sceneOrder[currentQIndex % 5];
  generateScenarioForClass(selectedClass, slot);

  char topLine[17];
  snprintf_P(topLine, 17, PSTR("C%d Q%d/%d %s"), selectedClass, currentQIndex + 1, questionsPerSession, sceneType);
  lcdPrint16(0, topLine);
  lcdPrint16(1, lcdShortQ);

  questionStartMs = millis();
  sendStatePacket();
  sendQuestionPacket();
  sendInputPacket();
}

void evaluateAnswer(bool timedOut) {
  currentState = STATE_FEEDBACK;
  feedbackStartMs = millis();

  long userVal = (inputLen > 0) ? atol(inputBuf) : -999999L;
  lastAnswerCorrect = (!timedOut && inputLen > 0 && userVal == correctAnswer);

  int delta = 0;
  if (lastAnswerCorrect) {
    streakCount++;
    int basePts = (selectedClass <= 4) ? 15 : ((selectedClass <= 8) ? 20 : 25);
    int speedBonus = 0;
    unsigned long elapsed = millis() - questionStartMs;
    if (elapsed < questionDurationMs / 2) speedBonus = 5;
    delta = basePts + speedBonus;
    sessionScore += delta;

    char l1[17], l2[17];
    snprintf_P(l1, 17, PSTR("CORRECT! +%d pts"), delta);
    snprintf_P(l2, 17, PSTR("Score:%d Strk:%d"), sessionScore, streakCount);
    lcdPrint16(0, l1);
    lcdPrint16(1, l2);
    playCorrectSound();
  } else {
    streakCount = 0;
    char l1[17];
    if (timedOut) strcpy_P(l1, PSTR("TIME UP!"));
    else snprintf_P(l1, 17, PSTR("WRONG! Ans:%ld"), correctAnswer);
    lcdPrint16(0, l1);
    lcdPrint16_P(1, PSTR("Check Laptop WHY"));
    playWrongSound();
  }

  Serial.print(F("ANS:"));
  Serial.print(lastAnswerCorrect ? F("OK") : (timedOut ? F("TIME") : F("NO")));
  Serial.print(F("|DELTA:"));
  Serial.print(delta);
  Serial.print(F("|CORRECT:"));
  Serial.print(correctAnswer);
  Serial.print(F("|SCORE:"));
  Serial.print(sessionScore);
  Serial.print(F("|WHY:"));
  Serial.println(whyText);
}

void finishSession() {
  currentState = STATE_RESULT;
  saveClassBestScore(selectedClass, sessionScore);
  int best = getClassBestScore(selectedClass);

  char l1[17], l2[17];
  snprintf_P(l1, 17, PSTR("DONE! Score:%d"), sessionScore);
  snprintf_P(l2, 17, PSTR("Best:%d  *:Next"), best);
  lcdPrint16(0, l1);
  lcdPrint16(1, l2);

  Serial.print(F("END|CLS:"));
  Serial.print(selectedClass);
  Serial.print(F("|SCORE:"));
  Serial.print(sessionScore);
  Serial.print(F("|BEST:"));
  Serial.println(best);
  playBootJingle();
}

// -------------------- KEYPAD & SERIAL INPUT HANDLERS --------------------
void handleGameKey(char k) {
  if (k == '\0') return;

  randomSeed(random(0, 32767) ^ micros());

  if (currentState == STATE_MULTIPLAYER) {
    Serial.print(F("HWKEY:"));
    Serial.println(k);
    playTone(720, 35);
    return;
  }

  if (k == 'B' && currentState != STATE_CLASS_SELECT) {
    soundEnabled = !soundEnabled;
    if (soundEnabled) tone(BUZZER_PIN, 880, 60);
    sendStatePacket();
    return;
  }

  if (currentState == STATE_CLASS_SELECT) {
    if (k == '#') {
      cheatListening = true;
      cheatPos = 0;
      playTone(600, 50);
      return;
    }
    if (cheatListening && k >= '0' && k <= '9') {
      cheatBuf[cheatPos++] = k;
      playTone(700 + cheatPos * 80, 40);
      if (cheatPos == 4) {
        cheatBuf[4] = '\0';
        cheatListening = false;
        if (strcmp_P(cheatBuf, PSTR("1729")) == 0) {
          cheatActive = !cheatActive;
          lcdPrint16_P(1, cheatActive ? PSTR("CHEAT 1729 ON!  ") : PSTR("CHEAT 1729 OFF  "));
          Serial.print(F("CHEAT:"));
          Serial.println(cheatActive ? 1 : 0);
          playBootJingle();
        }
      }
      return;
    }
    cheatListening = false;

    if (k >= '1' && k <= '9') selectedClass = k - '0';
    else if (k == '0') selectedClass = 10;
    else if (k == 'A') selectedClass = 11;
    else if (k == 'B') selectedClass = 12;
    else if (k == 'D') {
      playTone(900, 80);
      startNewSession(selectedClass);
      return;
    }

    char l1[17];
    snprintf_P(l1, 17, PSTR("TARKAKOSHA Cls%2d"), selectedClass);
    lcdPrint16(0, l1);
    playTone(550 + selectedClass * 25, 45);
    sendStatePacket();
    return;
  }

  if (currentState == STATE_PLAYING) {
    if (k == '*') {
      playTone(400, 80);
      enterClassSelect();
      return;
    }
    if (k >= '0' && k <= '9') {
      if (inputLen < 8) {
        inputBuf[inputLen++] = k;
        inputBuf[inputLen] = '\0';
        char line[17];
        snprintf_P(line, 17, PSTR("Ans: %s"), inputBuf);
        lcdPrint16(1, line);
        playTone(620, 35);
        sendInputPacket();
      }
      return;
    }
    if (k == 'C') {
      inputLen = 0;
      inputBuf[0] = '\0';
      lcdPrint16(1, lcdShortQ);
      playTone(440, 45);
      sendInputPacket();
      return;
    }
    if (k == 'A') {
      if (!hintUsedThisQ) {
        hintUsedThisQ = true;
        if (!cheatActive && sessionScore >= 5) sessionScore -= 5;
      }
      lcdPrint16_P(1, PSTR("Hint on Laptop! "));
      playTone(820, 70);
      Serial.print(F("HINT:"));
      Serial.println(hintText);
      sendStatePacket();
      return;
    }
    if (k == 'D') {
      if (inputLen > 0) {
        evaluateAnswer(false);
      }
      return;
    }
  }

  if (currentState == STATE_FEEDBACK) {
    if (k == 'D' || k == '*') {
      currentQIndex++;
      if (currentQIndex >= questionsPerSession) finishSession();
      else startNextQuestion();
    }
    return;
  }

  if (currentState == STATE_RESULT) {
    if (k == '*' || k == 'D') {
      playTone(750, 70);
      enterClassSelect();
    }
    return;
  }
}

void processSerialCommand(char* cmd) {
  if (strcmp_P(cmd, PSTR("PING")) == 0) {
    Serial.println(F("PONG:TARKAKOSHA_V5"));
    sendStatePacket();
    if (currentState == STATE_PLAYING) sendQuestionPacket();
  } else if (strncmp_P(cmd, PSTR("CLASS:"), 6) == 0) {
    int cls = atoi(cmd + 6);
    if (cls >= 1 && cls <= 12) startNewSession(cls);
  } else if (strncmp_P(cmd, PSTR("KEY:"), 4) == 0) {
    handleGameKey(cmd[4]);
  } else if (strcmp_P(cmd, PSTR("HOME")) == 0) {
    enterClassSelect();
  } else if (strncmp_P(cmd, PSTR("QLEN:"), 5) == 0) {
    int q = atoi(cmd + 5);
    if (q >= 3 && q <= 10) questionsPerSession = q;
    sendStatePacket();
  } else if (strncmp_P(cmd, PSTR("CHEAT:"), 6) == 0) {
    cheatActive = (atoi(cmd + 6) == 1);
    sendStatePacket();
  } else if (strncmp_P(cmd, PSTR("CUSTOMQ|"), 8) == 0) {
    char* p = strtok(cmd + 8, "|");
    if (p) strncpy(customScene, p, 9);
    p = strtok(NULL, "|");
    if (p) customAnswer = atol(p);
    p = strtok(NULL, "|");
    if (p) strncpy(customQText, p, 95);
    p = strtok(NULL, "|");
    if (p) strncpy(customHint, p, 55);
    p = strtok(NULL, "|");
    if (p) strncpy(customWhy, p, 63);
    hasCustomQ = true;
    Serial.println(F("CUSTOMQ_OK"));
  } else if (strncmp_P(cmd, PSTR("MP|"), 3) == 0) {
    // Multiplayer LCD & Buzzer Sync: MP|SND|LINE1|LINE2
    currentState = STATE_MULTIPLAYER;
    char* snd = strtok(cmd + 3, "|");
    char* l1  = strtok(NULL, "|");
    char* l2  = strtok(NULL, "|");
    if (l1) lcdPrint16(0, l1);
    if (l2) lcdPrint16(1, l2);
    if (snd) {
      if (strcmp_P(snd, PSTR("OK")) == 0) playCorrectSound();
      else if (strcmp_P(snd, PSTR("NO")) == 0) playWrongSound();
      else if (strcmp_P(snd, PSTR("TICK")) == 0) playTone(980, 30);
      else if (strcmp_P(snd, PSTR("CRASH")) == 0) playCrashSound();
      else if (strcmp_P(snd, PSTR("WIN")) == 0) playBootJingle();
    }
  }
}

// -------------------- SETUP & MAIN LOOP --------------------
void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.begin(115200);

  lcd.init();
  lcd.backlight();
  lcdPrint16_P(0, PSTR("  TARKAKOSHA    "));
  lcdPrint16_P(1, PSTR("Logic Treasury  "));
  playBootJingle();
  delay(1200);

  randomSeed(analogRead(A0) ^ micros());
  enterClassSelect();
}

void loop() {
  char k = keypad.getKey();
  if (k) handleGameKey(k);

  while (Serial.available() > 0) {
    char c = (char)Serial.read();
    if (c == '\n' || c == '\r') {
      if (serialPos > 0) {
        serialLine[serialPos] = '\0';
        processSerialCommand(serialLine);
        serialPos = 0;
      }
    } else if (serialPos < sizeof(serialLine) - 1) {
      serialLine[serialPos++] = c;
    }
  }

  if (currentState == STATE_PLAYING) {
    unsigned long elapsed = millis() - questionStartMs;
    if (elapsed >= questionDurationMs) {
      evaluateAnswer(true);
    } else {
      int remSec = (int)((questionDurationMs - elapsed) / 1000UL);
      if (remSec != lastSentSec) {
        lastSentSec = remSec;
        Serial.print(F("TICK:"));
        Serial.println(remSec);
        if (remSec <= 5 && remSec > 0) playTone(950, 25);
      }
    }
  }

  if (currentState == STATE_FEEDBACK) {
    if (millis() - feedbackStartMs >= 3500UL) {
      currentQIndex++;
      if (currentQIndex >= questionsPerSession) finishSession();
      else startNextQuestion();
    }
  }
}
