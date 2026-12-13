import fs from "fs/promises";

interface LightPos {
  light: number;
  gridX: number;
  gridY: number;
  x: number;
  y: number;
}

class LightGrid {
  private maxNumber: number;
  private connections: Map<number, Set<number>>;

  private grid: number[][];

  constructor() {
    this.maxNumber = 0;
    this.grid = [];
    this.connections = new Map<number, Set<number>>();
  }

  public addConnection(a: number, b: number) {
    if (!this.connections.has(a)) {
      this.connections.set(a, new Set<number>());
    }

    this.connections.get(a)!.add(b);

    if (!this.connections.has(b)) {
      this.connections.set(b, new Set<number>());
    }

    this.connections.get(b)!.add(a);

    if (a > this.maxNumber) {
      this.maxNumber = a;
    }
    if (b > this.maxNumber) {
      this.maxNumber = b;
    }
  }

  public addConnectionFromString(stringConnection: string) {
    var splittedStringConnection = stringConnection.split("-");

    var firtNumber = Number.parseInt(splittedStringConnection[0]);

    if (Number.isNaN(firtNumber)) {
      console.error(`Something wet wrong when parsing ${stringConnection}`);
      return;
    }

    var otherNumbers = splittedStringConnection[1]
      .split(",")
      .map((numberString) => Number.parseInt(numberString));

    for (let index = 0; index < otherNumbers.length; index++) {
      const otherNumber = otherNumbers[index];
      if (Number.isNaN(firtNumber)) {
        console.error(
          `Something wet wrong when parsing ${stringConnection}. Other number ${index} was not parsed`,
        );
        continue;
      }

      this.addConnection(firtNumber, otherNumber);
    }
  }

  public removeLightFromConnections(light: number) {
    if (!this.connections.has(light)) {
      return;
    }

    const connectedLights = this.connections.get(light)!;

    for (const connectedLight of connectedLights) {
      if (!this.connections.has(connectedLight)) {
        continue;
      }
      this.connections.get(connectedLight)!.delete(light);
    }

    this.connections.delete(light);

    //console.log(`Removed ${light}`);
  }

  public findCenterLight(): number {
    let corners: number[] = [];
    let edges: number[] = [];

    while (this.connections.size > 4) {
      console.log(this.connections.size);
      corners = [];
      edges = [];
      for (const [lightNumber, connectedLights] of this.connections) {
        const numberOfConnections = connectedLights.size;

        if (numberOfConnections == 2) {
          corners.push(lightNumber);
        } else if (numberOfConnections === 3) {
          edges.push(lightNumber);
        }
      }

      for (let index = 0; index < corners.length; index++) {
        const corner = corners[index];

        this.removeLightFromConnections(corner);
      }

      for (let index = 0; index < edges.length; index++) {
        const edge = edges[index];

        this.removeLightFromConnections(edge);
      }

      if (this.connections.size === 1) {
        return this.connections.keys().next().value!;
      } else if (this.connections.size === 4) {
        console.log("Grid size was even :(");
        return -1;
      }
    }

    return -1;
  }

  public findPositionOfLight(light: number): { x: number; y: number } | null {
    if (this.grid.length === 0) {
      console.log("fill grid first");
      return null;
    }

    const anchorLightPositions: LightPos[] = [];

    let searchLightPos: LightPos | undefined;

    for (let i = 0; i < this.grid.length; i++) {
      for (let j = 0; j < this.grid[0].length; j++) {
        const light_ = this.grid[i][j];
        if (light_ === 1) {
          console.log(
            `Light 1 at (${i}, ${j}) grid index and at coords (47,30)`,
          );
          if (light === light_) {
            return { x: 47, y: 30 };
          }
          anchorLightPositions.push({
            light: 1,
            gridX: i,
            gridY: j,
            x: 47,
            y: 30,
          });
        }
        if (light_ === 2) {
          console.log(
            `Light 2 at (${i}, ${j}) grid index and at coords (29,59)`,
          );
          if (light === light_) {
            return { x: 29, y: 59 };
          }
          anchorLightPositions.push({
            light: 2,
            gridX: i,
            gridY: j,
            x: 29,
            y: 59,
          });
        }
        if (light_ === 3) {
          console.log(
            `Light 3 at (${i}, ${j}) grid index and at coords (56,35)`,
          );
          if (light === light_) {
            return { x: 56, y: 35 };
          }
          anchorLightPositions.push({
            light: 3,
            gridX: i,
            gridY: j,
            x: 56,
            y: 35,
          });
        }

        if (light_ === light) {
          searchLightPos = {
            light,
            gridX: i,
            gridY: j,
            x: -1,
            y: -1,
          };
        }
      }
    }

    if (!searchLightPos) {
      console.log(`${light} not in grid`);
      return null;
    }

    let ratioX = 1;
    let ratioY = 1;

    let xGrid0 = 0;
    let yGrid0 = 0;

    for (const light1 of anchorLightPositions) {
      for (const light2 of anchorLightPositions) {
        if (light1.light === light2.light) {
          continue;
        }

        const dGridX = light1.gridX - light2.gridX;
        const dGridY = light1.gridY - light2.gridY;
        const dX = light1.x - light2.x;
        const dY = light1.y - light2.y;

        console.log(
          `Light ${light1.light} vs light ${light2.light}, (${dGridX}, ${dGridY}) corresponds to (${dX}, ${dY})`,
        );

        ratioX = dX / dGridX;
        ratioY = dY / dGridY;
        xGrid0 = light1.x - ratioX * light1.gridX;
        yGrid0 = light1.y - ratioY * light1.gridY;

        console.log(
          `ratio : (${ratioX}, ${ratioY}), grid0 : (${xGrid0}, ${yGrid0})`,
        );
      }

      break;
    }

    return {
      x: searchLightPos.gridX * ratioX + xGrid0,
      y: searchLightPos.gridY * ratioY + yGrid0,
    };
  }

  public fillGrid() {
    let corners: number[] = [];
    let edges: number[] = [];

    let gridSize = Math.sqrt(this.connections.size);

    console.log(gridSize);

    if (!Number.isInteger(gridSize)) {
      console.log("grid size not int");
      return;
    }

    this.grid = Array.from({ length: gridSize }, () =>
      Array.from({ length: gridSize }, () => -1),
    );

    console.log(this.connections.size);

    corners = [];
    edges = [];

    for (const [lightNumber, connectedLights] of this.connections) {
      const numberOfConnections = connectedLights.size;

      if (numberOfConnections == 2) {
        corners.push(lightNumber);
      } else if (numberOfConnections === 3) {
        edges.push(lightNumber);
      }
    }

    const topLeftCorner = corners[0];
    const topLeftCornerConnections = this.connections.get(topLeftCorner)!;

    let edgeRight: number | undefined = Array.from(topLeftCornerConnections)[0];
    let edgeBottom: number | undefined = Array.from(
      topLeftCornerConnections,
    )[1];

    let corner = topLeftCorner;

    let nextCorner = -1;

    for (let i = 0; i < gridSize - 1; i++) {
      const lastIteration = i === gridSize - 2;
      let nextStartingEdgeRight = -1;
      let nextStartingEdgeBottom = -1;

      if (lastIteration) {
        console.log("Last iteration ! ");
      }

      let edgeRightConnections: Set<number> = this.connections.get(edgeRight)!;
      let edgeBottomConnections: Set<number> =
        this.connections.get(edgeBottom)!;

      for (const edgeRightConnection of edgeRightConnections) {
        for (const edgeBottomConnection of edgeBottomConnections) {
          if (
            edgeRightConnection === edgeBottomConnection &&
            edgeRightConnection !== corner
          ) {
            nextCorner = edgeRightConnection;
          }
        }
      }

      const topRow: number[] = [edgeRight];
      const leftColumn: number[] = [edgeBottom];

      let reachedEnd = false;

      while (edgeRight !== undefined) {
        edgeRightConnections = this.connections.get(edgeRight)!;
        edgeRight = undefined;

        for (const edgeRightConnection of edgeRightConnections) {
          if (topRow.includes(edgeRightConnection)) {
            continue;
          }

          if (nextStartingEdgeRight === -1) {
            const edgeRightConnectionConnections =
              this.connections.get(edgeRightConnection)!;
            if (edgeRightConnectionConnections.has(nextCorner)) {
              nextStartingEdgeRight = edgeRightConnection;
            }
          }
          if (!reachedEnd) {
            if (edges.includes(edgeRightConnection)) {
              edgeRight = edgeRightConnection;
              topRow.push(edgeRight);
              if (nextStartingEdgeRight !== -1) {
                break;
              }
            }
            if (
              corners.includes(edgeRightConnection) &&
              edgeRightConnection !== corner
            ) {
              topRow.push(edgeRightConnection);
              console.log("reached end of top row");
              edgeRight = edgeRightConnection;
              reachedEnd = true;
              if (nextStartingEdgeRight !== -1) {
                break;
              }
            }
          }
        }
      }

      reachedEnd = false;

      while (edgeBottom !== undefined) {
        edgeBottomConnections = this.connections.get(edgeBottom)!;
        edgeBottom = undefined;

        for (const edgeBottomConnection of edgeBottomConnections) {
          if (leftColumn.includes(edgeBottomConnection)) {
            continue;
          }
          if (nextStartingEdgeBottom === -1) {
            const edgeBottomConnectionConnections =
              this.connections.get(edgeBottomConnection)!;
            if (edgeBottomConnectionConnections.has(nextCorner)) {
              nextStartingEdgeBottom = edgeBottomConnection;
            }
          }
          if (!reachedEnd) {
            if (edges.includes(edgeBottomConnection)) {
              edgeBottom = edgeBottomConnection;
              leftColumn.push(edgeBottom);
              if (nextStartingEdgeBottom !== -1) {
                break;
              }
            }
            if (
              corners.includes(edgeBottomConnection) &&
              edgeBottomConnection !== corner
            ) {
              edgeBottom = edgeBottomConnection;
              leftColumn.push(edgeBottomConnection);
              console.log("reached end of left column");
              reachedEnd = true;
              if (nextStartingEdgeBottom !== -1) {
                break;
              }
            }
          }
        }
      }

      console.log("Corner :", corner);

      console.log("Top row :", topRow);
      console.log("Left column :", leftColumn);

      console.log("Next corner :", nextCorner);
      console.log("Next edge right :", nextStartingEdgeRight);

      console.log("Next edge bottom :", nextStartingEdgeBottom);

      this.grid[i][i] = corner;

      this.removeLightFromConnections(corner);

      for (
        let indexRow = 0;
        indexRow < (lastIteration ? 1 : topRow.length);
        indexRow++
      ) {
        const light = topRow[indexRow]!;
        this.grid[i][i + indexRow + 1] = light;
        this.removeLightFromConnections(light);
      }
      for (
        let indexColumn = 0;
        indexColumn < (lastIteration ? 1 : leftColumn.length);
        indexColumn++
      ) {
        const light = leftColumn[indexColumn];
        this.grid[i + indexColumn + 1][i] = light;
        this.removeLightFromConnections(light);
      }

      //console.log(this.grid);
      console.log(this.connections.size);
      corner = nextCorner;
      edgeRight = nextStartingEdgeRight;
      edgeBottom = nextStartingEdgeBottom;

      corners = [];
      edges = [];

      for (const [lightNumber, connectedLights] of this.connections) {
        const numberOfConnections = connectedLights.size;

        if (numberOfConnections == 2) {
          corners.push(lightNumber);
        } else if (numberOfConnections === 3) {
          edges.push(lightNumber);
        }
      }
    }

    this.grid[gridSize - 1][gridSize - 1] = Array.from(
      this.connections.keys(),
    )[0];

    console.log("Final grid : ");
    console.log(this.grid);

    const center = Math.floor((gridSize - 1) / 2);

    console.log("Grid Center : ", this.grid[center][center]);
  }
}

function challenge1() {
  //Reading file
  fs.readFile("./input_challenge1.txt").then((buffer) => {
    const connectionsString = buffer.toString().split("\n");

    // const connectionsString = [
    //   "7-8",
    //   "6-9,8",
    //   "1-4,6",
    //   "5-7,6,2",
    //   "9-2,4",
    //   "3-1",
    //   "8-3",
    // ];

    const lightGrid = new LightGrid();

    for (let index = 0; index < connectionsString.length; index++) {
      const connectionString = connectionsString[index];
      lightGrid.addConnectionFromString(connectionString);
    }

    const centerLight = lightGrid.findCenterLight();

    console.log(`RESULT CHALLENGE 1 : ${centerLight}`);
  });
}

function challenge2() {
  //Reading file
  fs.readFile("./input_challenge2.txt").then((buffer) => {
    const connectionsString = buffer.toString().split("\n");

    // const connectionsString = [
    //   "7-8",
    //   "6-9,8",
    //   "1-4,6",
    //   "5-7,6,2",
    //   "9-2,4",
    //   "3-1",
    //   "8-3",
    // ];

    const lightGrid = new LightGrid();

    for (let index = 0; index < connectionsString.length; index++) {
      const connectionString = connectionsString[index];
      lightGrid.addConnectionFromString(connectionString);
    }

    lightGrid.fillGrid();
    const posLight2026 = lightGrid.findPositionOfLight(2026);

    console.log(`RESULT CHALLENGE 2 : ${posLight2026?.x}, ${posLight2026?.y}`);
  });
}

challenge1(); //1298
challenge2(); // 44,57
