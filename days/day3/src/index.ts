import fs from "fs/promises";

class Map {
  private matrix: boolean[][];

  public width: number;
  public height: number;

  constructor(stringMap: string) {
    const mapStringRow = stringMap.split("\n");

    this.width = mapStringRow[0].length;

    this.matrix = [];

    this.height = 0;

    for (let i = 0; i < mapStringRow.length; i++) {
      const stringRow = mapStringRow[i];

      const matrixRow: boolean[] = [];

      if (stringRow.length !== this.width) {
        console.log("Discarding row " + i);
        continue;
      }

      for (let j = 0; j < this.width; j++) {
        const stringElement = stringRow[j];
        matrixRow.push(stringElement === "#");
      }

      this.matrix.push(matrixRow);
      this.height++;
    }
  }

  public isTreeAt(x: number, y: number): boolean {
    if (x < 0 || x > this.width - 1) {
      return false;
    }
    if (y < 0 || y > this.height - 1) {
      return false;
    }

    return this.matrix[y][x];
  }

  public countAllSquareOfTrees(): number {
    let count = 0;

    for (let j = 0; j < this.height - 1; j++) {
      for (let i = 0; i < this.width - 1; i++) {
        const tree = this.isTreeAt(i, j);

        if (!tree) {
          continue;
        }

        //GO through the rest of the line
        for (let i2 = i + 1; i2 < this.width; i2++) {
          const tree2 = this.isTreeAt(i2, j);
          if (!tree2) {
            continue;
          }

          //found 2 trees in in the same line, checking for the 2 other corners
          const squareSize = i2 - i;
          const isSquareTree =
            this.isTreeAt(i, j + squareSize) &&
            this.isTreeAt(i2, j + squareSize);

          if (isSquareTree) {
            count++;
            console.log(
              `Found tree square at (${i}, ${j}), (${i2}, ${j}), (${i}, ${
                j + squareSize
              }), (${i2}, ${j + squareSize})`
            );
          }
        }
      }
    }

    return count;
  }

  public countAllSquareOfTreesWithRotation(): number {
    let count = 0;

    for (let j = 0; j < this.height - 1; j++) {
      for (let i = 0; i < this.width - 1; i++) {
        const tree = this.isTreeAt(i, j);

        if (!tree) {
          continue;
        }

        //GO through the rest of tree at the bottom right
        for (let j2 = j; j2 < this.height; j2++) {
          for (let i2 = i + 1; i2 < this.width; i2++) {
            const tree2 = this.isTreeAt(i2, j2);
            if (!tree2) {
              continue;
            }

            //found 2 trees in in the same line, checking for the 2 other corners

            const dx = i2 - i;
            const dy = j2 - j;

            const tree3 = this.isTreeAt(i2 - dy, j2 + dx);

            const tree4 = this.isTreeAt(i - dy, j + dx);

            const isSquareTree = tree3 && tree4;

            if (isSquareTree) {
              count++;
              console.log(
                `Found tree square at (${i}, ${j}), (${i2}, ${j2}), (${
                  i2 - dy
                }, ${j2 + dx}), (${i - dy}, ${j + dx})`
              );
            }
          }
        }
      }
    }

    return count;
  }
}

function challenge1() {
  //Reading file
  fs.readFile("./input_challenge1.txt").then((buffer) => {
    const stringMap = buffer.toString();

    const map = new Map(stringMap);

    console.log(`Map size : (${map.width}, ${map.height})`);

    const nbOfSquareOfTrees = map.countAllSquareOfTrees();
    console.log(`RESULT CHALLENGE 1 : ${nbOfSquareOfTrees}`);
  });
}

function challenge2() {
  //Reading file
  fs.readFile("./input_challenge2.txt").then((buffer) => {
    const stringMap = buffer.toString();

    const map = new Map(stringMap);

    console.log(`Map size : (${map.width}, ${map.height})`);

    const nbOfSquareOfTrees = map.countAllSquareOfTreesWithRotation();
    console.log(`RESULT CHALLENGE 2 : ${nbOfSquareOfTrees}`);
  });
}

challenge1();
challenge2();
