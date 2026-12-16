import fs from "fs/promises";

type Trace = "#" | "." | "|" | "-" | "F" | "7" | "L" | "J";

class MainBoard {
  private grid: Trace[][];

  public gridSize: number;

  constructor(gridString: string) {
    this.grid = [];

    const lines = gridString.split("\n");

    this.gridSize = lines.length;

    for (let j = 0; j < lines.length; j++) {
      const line = lines[j];
      const row: Trace[] = [];

      for (let i = 0; i < line.length; i++) {
        const trace = line[i] as Trace;
        row.push(trace);
      }

      this.grid.push(row);
    }

    console.log(this.grid);
  }

  public getTraceAt(x: number, y: number): Trace | null {
    if (x < 0 || x >= this.gridSize) {
      return null;
    }
    if (y < 0 || y >= this.gridSize) {
      return null;
    }

    return this.grid[y][x];
  }

  public setTraceAt(x: number, y: number, trace: Trace): void {
    if (x < 0 || x >= this.gridSize) {
      return;
    }
    if (y < 0 || y >= this.gridSize) {
      return;
    }

    this.grid[y][x] = trace;
  }

  public fillDamagedTraces() {
    for (let j = 0; j < this.gridSize; j++) {
      for (let i = 0; i < this.gridSize; i++) {
        const trace = this.getTraceAt(i, j);
        if (trace !== ".") {
          continue;
        }
      }
    }
  }

  public getCostOfCoord(x: number, y: number): number {
    if (x < 0 || x >= this.gridSize) {
      return 0;
    }
    if (y < 0 || y >= this.gridSize) {
      return 0;
    }
    let cost = 0;

    return cost;
  }

  public calculateCost(): number {
    let cost = 0;

    return cost;
  }
}

function challenge1() {
  //Reading file
  fs.readFile("./input_challenge1.txt").then((buffer) => {
    //const gridString = buffer.toString();

    const gridString = `...#..
......
F...F.
L..7..
......
...#..`;

    const mainBoard = new MainBoard(gridString);

    console.log(`RESULT CHALLENGE 1 : ${""}`);
  });
}

function challenge2() {
  //Reading file
  fs.readFile("./input_challenge2.txt").then((buffer) => {
    console.log(`RESULT CHALLENGE 2 : ${""}`);
  });
}

challenge1();
//challenge2();
