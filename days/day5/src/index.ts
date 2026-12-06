import fs from "fs/promises";

abstract class Button {
  public abstract applyOperation(numberOnScreen: number): number;
  public abstract toString(): string;

  public static parseButton(buttonString: string): Button {
    let buttonStringWithoutBrackets = buttonString
      .replace("[", "")
      .replace("]", "");

    return new AppendButton(3);
  }
}

class AppendButton extends Button {
  private A: number;

  constructor(A: number) {
    super();
    this.A = A;
  }

  public applyOperation(numberOnScreen: number): number {
    return numberOnScreen === 0
      ? this.A
      : numberOnScreen * Math.pow(10, Math.floor(Math.log10(this.A)) + 1) +
          this.A;
  }
  public toString(): string {
    return `[${this.A}]`;
  }
}

class MultiplyButton extends Button {
  private A: number;

  constructor(A: number) {
    super();
    this.A = A;
  }

  public applyOperation(numberOnScreen: number): number {
    return numberOnScreen * this.A;
  }
  public toString(): string {
    return `[*${this.A}]`;
  }
}

class DivideButton extends Button {
  private A: number;

  constructor(A: number) {
    super();
    this.A = A;
  }

  public applyOperation(numberOnScreen: number): number {
    return Math.floor(numberOnScreen / this.A);
  }
  public toString(): string {
    return `[/${this.A}]`;
  }
}

class ReplaceButton extends Button {
  private A: number;
  private B: number;

  constructor(A: number, B: number) {
    super();
    this.A = A;
    this.B = B;
  }

  public applyOperation(numberOnScreen: number): number {
    let numberString = numberOnScreen.toString();
    numberString = numberString.replaceAll(
      this.A.toString(),
      this.B.toString()
    );

    return Number.parseInt(numberString);
  }
  public toString(): string {
    return `[${this.A}->${this.B}]`;
  }
}

class OctButton extends Button {
  constructor() {
    super();
  }

  public applyOperation(numberOnScreen: number): number {
    return Number.parseInt(numberOnScreen.toString(8));
  }
  public toString(): string {
    return "[oct]";
  }
}

class BkspButton extends Button {
  constructor() {
    super();
  }

  public applyOperation(numberOnScreen: number): number {
    if (numberOnScreen < 10) {
      return 0;
    }

    return Math.floor(numberOnScreen / 10);
  }
  public toString(): string {
    return "[bksp]";
  }
}

function findEveryNumberPossibleWith3Buttons(buttons: Button[]): number[] {
  const possibleNumberSet = new Set([0]);

  for (let i1 = 0; i1 < buttons.length; i1++) {
    const button1 = buttons[i1]!;
    for (let i2 = 0; i2 < buttons.length; i2++) {
      const button2 = buttons[i2]!;
      for (let i3 = 0; i3 < buttons.length; i3++) {
        const button3 = buttons[i3]!;

        const finalNumberOnScreen = button1.applyOperation(
          button2.applyOperation(button3.applyOperation(0))
        );

        possibleNumberSet.add(finalNumberOnScreen);
      }

      const finalNumberOnScreen = button1.applyOperation(
        button2.applyOperation(0)
      );

      possibleNumberSet.add(finalNumberOnScreen);
    }

    const finalNumberOnScreen = button1.applyOperation(0);
    possibleNumberSet.add(finalNumberOnScreen);
  }

  return Array.from(possibleNumberSet.values()).sort((a, b) => a - b);
}

function challenge1() {
  //Reading file
  fs.readFile("./input_challenge1.txt").then((buffer) => {
    const stringMap = buffer.toString();

    const appendButton9 = new AppendButton(9);

    const mulitiplyButton9 = new MultiplyButton(9);

    const devide2Button = new DivideButton(2);

    const replaceButton1_9 = new ReplaceButton(1, 9);

    const octButton = new OctButton();

    const bkspButton = new BkspButton();

    const everyNumberPossible = findEveryNumberPossibleWith3Buttons([
      appendButton9,
      mulitiplyButton9,
      devide2Button,
      replaceButton1_9,
      octButton,
      bkspButton,
    ]);

    console.log(`Every number possible ${everyNumberPossible}`);

    let sum = 0;

    everyNumberPossible.forEach((num) => (sum += num));

    console.log(`RESULT CHALLENGE 1 : ${sum}`);
  });
}

function challenge2() {
  //Reading file
  fs.readFile("./input_challenge2.txt").then((buffer) => {
    const stringMap = buffer.toString();

    console.log(`RESULT CHALLENGE 2 : ${0}`);
  });
}

challenge1();
//challenge2();
