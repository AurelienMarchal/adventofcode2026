import fs from "fs/promises";

type Trace = "#" | "." | "|" | "-" | "F" | "7" | "L" | "J";

/**
 *  1
 *8   2
 *  4

L = left
B = bottom
R = right
T = top
xxxx = LBRT

*/
const traceBitRepresentation : Record<Trace, number> = {
  "#" : 0,  //0000
  "L" : 3,  //0011
  "|" : 5,  //0101
  "F" : 6,  //0110
  "J" : 9,  //1001
  "-" : 10, //1010
  "7" : 12, //1100
  "." : 15  //1111
}

const bitRepresentationToTrace : Record<number, Trace> = {
  0 : "#",
  3 : "L",
  5 : "|",
  6 : "F",
  9 : "J",
  10 : "-",
  12 : "7",
  15 : "."
}

const costPerTrace : Partial<Record<Trace, number>> = {
  "L" : 11, 
  "|" : 2, 
  "F" : 5, 
  "J" : 13, 
  "-" : 3, 
  "7" : 7, 
}

class MainBoard {
  public traceGrid: Trace[][];
  private bitGrid: number[][];

  public gridSize: number;

  constructor(gridString: string) {
    this.traceGrid = [];
    this.bitGrid = []

    const lines = gridString.split("\n");

    this.gridSize = lines.length;

    for (let j = 0; j < lines.length; j++) {
      const line = lines[j];
      const traceRow: Trace[] = [];
      const bitRow : number[] = [];

      for (let i = 0; i < line.length; i++) {
        const trace = line[i] as Trace;
        traceRow.push(trace);
        bitRow.push(traceBitRepresentation[trace])
      }

      this.traceGrid.push(traceRow);
      this.bitGrid.push(bitRow);
    }

    console.table(this.traceGrid);
  }

  public clone() : MainBoard{
    const gridString = this.traceGrid.map((row) => row.join('')).join('\n');
    return new MainBoard(gridString);
  }

  public getTraceAt(x: number, y: number): Trace | null {
    if (x < 0 || x >= this.gridSize) {
      return null;
    }
    if (y < 0 || y >= this.gridSize) {
      return null;
    }

    return this.traceGrid[y][x];
  }

  public getBitAt(x: number, y: number): number | null {
    if (x < 0 || x >= this.gridSize) {
      return null;
    }
    if (y < 0 || y >= this.gridSize) {
      return null;
    }

    return this.bitGrid[y][x];
  }

  public setTraceAt(x: number, y: number, trace: Trace): void {
    if (x < 0 || x >= this.gridSize) {
      return;
    }
    if (y < 0 || y >= this.gridSize) {
      return;
    }

    this.traceGrid[y][x] = trace;
    this.bitGrid[y][x] = traceBitRepresentation[trace]
  }

  public getNeighbourBitRepresentation(x: number, y: number) : number | null{
    if (x < 0 || x >= this.gridSize) {
      return null;
    }
    if (y < 0 || y >= this.gridSize) {
      return null;
    }
    const topBit = this.getBitAt(x, y - 1) ?? 0;
    const bottomBit = this.getBitAt(x, y + 1) ?? 0;
    const rightBit = this.getBitAt(x + 1, y) ?? 0;
    const leftBit = this.getBitAt(x - 1, y) ?? 0;

    const topUnsure = topBit === 15;
    const bottomUnsure = bottomBit === 15;
    const rightUnsure = rightBit === 15;
    const leftUnsure = leftBit === 15;

    const sourceNb = (bottomBit & 1) + ((leftBit & 2) >> 1) + ((topBit & 4) >> 2) + ((rightBit & 8) >> 3);

    const neighbourBitRepresentation = 
      ((sourceNb > 2 && bottomUnsure) ? 0 : ((bottomBit & 1) << 2)) + 
      ((sourceNb > 2 && leftUnsure) ? 0 : ((leftBit & 2) << 2)) + 
      ((sourceNb > 2 && topUnsure) ? 0 : ((topBit & 4) >> 2)) + 
      ((sourceNb > 2 && rightUnsure) ? 0 : ((rightBit & 8) >> 2));

    //console.log(topBit, rightBit, bottomBit, leftBit);
    //console.log(((topBit & 4) >> 2), ((rightBit & 8) >> 2), ((bottomBit & 1) << 2), ((leftBit & 2) << 2));
    return neighbourBitRepresentation;
  }

  public allPossibilitesAt(x: number, y: number) : Trace[]{

    const possibleTraces : Trace[] = [];
    const traceAt = this.getTraceAt(x, y);

    if(traceAt === null){
      return [];
    }
    if(traceAt === "#"){
      return [];
    }
    if(traceAt !== "."){
      return [traceAt];
    }

    const topBit    = this.getBitAt(x    , y - 1) ?? 0;
    const bottomBit = this.getBitAt(x    , y + 1) ?? 0;
    const rightBit  = this.getBitAt(x + 1, y    ) ?? 0;
    const leftBit   = this.getBitAt(x - 1, y    ) ?? 0;

    const topSure = topBit !== 15;
    const bottomSure = bottomBit !== 15;
    const rightSure = rightBit !== 15;
    const leftSure = leftBit !== 15;

    const neighbourSureBitMask = (topSure ? 1 : 0) + (rightSure ? 2 : 0)  + (bottomSure ? 4 : 0) + (leftSure ? 8 : 0);

    const neighbourBitMask = 
      ((bottomBit & 1) << 2) + 
      ((leftBit   & 2) << 2) + 
      ((topBit    & 4) >> 2) + 
      ((rightBit  & 8) >> 2);

    //console.log(neighbourBitMask.toString(2));
    //console.log(neighbourSureBitMask.toString(2));

    for(const [trace, bitRepresentation] of Object.entries(traceBitRepresentation)){
      if(trace === "#"){
        continue;
      }
      if(trace === "."){
        continue;
      }
      const resultAfterMask = bitRepresentation & neighbourBitMask;
      const resultAfterSureMask = bitRepresentation & neighbourSureBitMask;
      if(resultAfterMask === bitRepresentation && resultAfterSureMask === (neighbourBitMask & neighbourSureBitMask)){
        possibleTraces.push(trace as Trace)
      }
    }

    return possibleTraces;
  }

  public fillDamagedTraces() {

    let nbChangedTraces = 1;

    while (nbChangedTraces > 0) {
      nbChangedTraces = 0;
      for (let j = 0; j < this.gridSize; j++) {
        for (let i = 0; i < this.gridSize; i++) {
          const trace = this.getTraceAt(i, j);
          if (trace !== ".") {
            continue;
          }

          const possibilities = this.allPossibilitesAt(i, j);
          console.log(i, j, possibilities)

          if(possibilities.length === 1){
            this.setTraceAt(i, j, possibilities[0]);
            nbChangedTraces++;
          }
        }
      }
      console.table(this.traceGrid);
      //console.table(this.bitGrid);
    }
  }

  public getCostOfCoord(x: number, y: number): number {
    if (x < 0 || x >= this.gridSize) {
      return 0;
    }
    if (y < 0 || y >= this.gridSize) {
      return 0;
    }
    const trace = this.getTraceAt(x, y);
    if(trace === null){
      return 0;
    }

    if(trace in costPerTrace){
      return costPerTrace[trace]! * (1 + x * 1000 + y);
    }

    return 0;
  }

  public calculateCost(): number {
    let cost = 0;
    for (let j = 0; j < this.gridSize; j++) {
        for (let i = 0; i < this.gridSize; i++) {
          cost += this.getCostOfCoord(i, j)
        }
      }
    return cost;
  }
}

function challenge1() {
  //Reading file
  fs.readFile("./input_challenge1.txt").then((buffer) => {
    const gridString = buffer.toString();

//     const gridString = `..........
// .|.F..|...
// ..|....-..
// ...L.F-..J
// L...#...-.
// .....-...|
// ..7#L..|..
// |.........
// ..||..-.-.
// ..........`;

    const mainBoard = new MainBoard(gridString);
    
    mainBoard.fillDamagedTraces()
    //console.log(mainBoard.allPossibilitesAt(9, 4))
    const cost = mainBoard.calculateCost()
    console.log(`RESULT CHALLENGE 1 : ${cost}`);
  });
}

function challenge2() {
  //Reading file
  fs.readFile("./input_challenge2.txt").then((buffer) => {
    //const gridString = buffer.toString();

    const gridString = `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`;

    const mainBoard = new MainBoard(gridString);
    const mainBoardClone = mainBoard.clone();
    mainBoard.fillDamagedTraces()
    console.table(mainBoardClone.traceGrid)
    const cost = mainBoard.calculateCost()
    console.log(`RESULT CHALLENGE 2 : ${cost}`);
  });
}

//challenge1(); //8071106047
challenge2();
  