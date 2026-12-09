import fs from "fs/promises";

abstract class Button {
  public abstract applyOperation(numberOnScreen: number): number;
  public abstract toString(): string;

  public static parseButton(buttonString: string): Button | null {
    let buttonStringWithoutBrackets = buttonString
      .replace("[", "")
      .replace("]", "");

    if (buttonStringWithoutBrackets === "oct") {
      return new OctButton();
    }
    if (buttonStringWithoutBrackets === "bksp") {
      return new BkspButton();
    }
    if (buttonStringWithoutBrackets.indexOf("/") === 0) {
      const A = Number.parseInt(buttonStringWithoutBrackets.replace("/", ""));
      return new DivideButton(A);
    }
    if (buttonStringWithoutBrackets.indexOf("*") === 0) {
      const A = Number.parseInt(buttonStringWithoutBrackets.replace("*", ""));
      return new MultiplyButton(A);
    }
    if (buttonStringWithoutBrackets.indexOf("->") >= 0) {
      const ABstring = buttonStringWithoutBrackets.split("->");
      const A = Number.parseInt(ABstring[0]!);
      const B = Number.parseInt(ABstring[1]!);

      if (Number.isNaN(A) || Number.isNaN(B)) {
        return null;
      }

      return new ReplaceButton(A, B);
    }

    const A = Number.parseInt(buttonStringWithoutBrackets);

    if (Number.isNaN(A)) {
      return null;
    }

    return new AppendButton(A);
  }
}

class AppendButton extends Button {
  private A: number;

  constructor(A: number) {
    super();
    this.A = A;
  }

  public applyOperation(numberOnScreen: number): number {
    const result =
      numberOnScreen === 0
        ? this.A
        : numberOnScreen * Math.pow(10, Math.floor(Math.log10(this.A)) + 1) +
          this.A;
    //if result more than 4 digits, do nothing
    return result >= 10000 ? numberOnScreen : result;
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
    const result = numberOnScreen * this.A;
    //if result more than 4 digits, do nothing
    return result >= 10000 ? numberOnScreen : result;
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
      this.B.toString(),
    );

    const result = Number.parseInt(numberString);

    //if result more than 4 digits, do nothing
    return result >= 10000 ? numberOnScreen : result;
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
    const result = Number.parseInt(numberOnScreen.toString(8));
    //if result more than 4 digits, do nothing
    return result >= 10000 ? numberOnScreen : result;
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
  const possibleNumberSet = new Set<number>([0]);

  for (let i1 = 0; i1 < buttons.length; i1++) {
    const button1 = buttons[i1]!;
    for (let i2 = 0; i2 < buttons.length; i2++) {
      const button2 = buttons[i2]!;
      for (let i3 = 0; i3 < buttons.length; i3++) {
        const button3 = buttons[i3]!;

        const finalNumberOnScreen = button1.applyOperation(
          button2.applyOperation(button3.applyOperation(0)),
        );

        possibleNumberSet.add(finalNumberOnScreen);
      }

      const finalNumberOnScreen = button1.applyOperation(
        button2.applyOperation(0),
      );

      possibleNumberSet.add(finalNumberOnScreen);
    }

    const finalNumberOnScreen = button1.applyOperation(0);
    possibleNumberSet.add(finalNumberOnScreen);
  }

  return Array.from(possibleNumberSet.values()).sort((a, b) => a - b);
}

function findEveryNumberPossibleWith4Digits(buttons: Button[]): number[] {
  let possibleNumberSet = new Set<number>();
  let newPossibleNumberSet = new Set<number>([0]);
  while (possibleNumberSet.size !== newPossibleNumberSet.size) {
    possibleNumberSet = new Set<number>(newPossibleNumberSet);
    for (const num of possibleNumberSet) {
      for (let index = 0; index < buttons.length; index++) {
        const button = buttons[index];
        const newNum = button.applyOperation(num);
        newPossibleNumberSet.add(newNum);
      }
    }

    console.log(
      `old size : ${possibleNumberSet.size} | new size : ${
        newPossibleNumberSet.size
      }; Growing by ${newPossibleNumberSet.size - possibleNumberSet.size}`,
    );
  }

  return Array.from(possibleNumberSet.values()).sort((a, b) => a - b);
}

function challenge1() {
  //Reading file
  fs.readFile("./input_challenge1.txt").then((buffer) => {
    const buttonsString = buffer.toString();

    const buttonsStringList = buttonsString.split(" ");

    const buttonList: Button[] = [];

    buttonsStringList.forEach((buttonString) => {
      const button = Button.parseButton(buttonString);
      if (button) {
        buttonList.push(button);
      }
    });

    //console.log(buttonList);

    const appendButton9 = new AppendButton(9);

    const mulitiplyButton9 = new MultiplyButton(9);

    const divideButton2 = new DivideButton(2);

    const replaceButton1_9 = new ReplaceButton(1, 9);

    const octButton = new OctButton();

    const bkspButton = new BkspButton();

    // const everyNumberPossible = findEveryNumberPossibleWith3Buttons([
    //   appendButton9,
    //   mulitiplyButton9,
    //   divideButton2,
    //   replaceButton1_9,
    //   octButton,
    //   bkspButton,
    // ]);

    const everyNumberPossible = findEveryNumberPossibleWith3Buttons(buttonList);

    console.log(`Every number possible ${everyNumberPossible}`);

    let sum = 0;

    everyNumberPossible.forEach((num) => (sum += num));

    console.log(`RESULT CHALLENGE 1 : ${sum}`);
  });
}

function challenge2() {
  //Reading file
  fs.readFile("./input_challenge2.txt").then((buffer) => {
    const buttonsString = buffer.toString();

    const buttonsStringList = buttonsString.split(" ");

    const buttonList: Button[] = [];

    buttonsStringList.forEach((buttonString) => {
      const button = Button.parseButton(buttonString);
      if (button) {
        buttonList.push(button);
      }
    });

    //console.log(buttonList);

    const appendButton9 = new AppendButton(9);

    const mulitiplyButton9 = new MultiplyButton(9);

    const divideButton2 = new DivideButton(2);

    const replaceButton1_9 = new ReplaceButton(1, 9);

    const octButton = new OctButton();

    const bkspButton = new BkspButton();

    // const everyNumberPossible = findEveryNumberPossibleWith4Digits([
    //   appendButton9,
    //   mulitiplyButton9,
    //   divideButton2,
    //   replaceButton1_9,
    //   octButton,
    //   bkspButton,
    // ]);

    const everyNumberPossible = findEveryNumberPossibleWith4Digits(buttonList);

    //console.log(`Every number possible ${everyNumberPossible}`);

    let sum = 0;

    everyNumberPossible.forEach((num) => (sum += num));

    console.log(`RESULT CHALLENGE 2 : ${sum}`);
  });
}

challenge1(); //25282
challenge2(); //43083850;
