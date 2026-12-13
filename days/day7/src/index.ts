import fs from "fs/promises";

type InstructionType = "At" | "From" | "Between" | "OnSameLine";

interface IInstruction {
  instructionType: InstructionType;
}

interface InstructionAt extends IInstruction {
  instructionType: "At";
  x: number;
  y: number;
}

interface InstructionFrom extends IInstruction {
  instructionType: "From";
  fromLocationId: string;
  dx: number;
  dy: number;
}

interface InstructionBetween extends IInstruction {
  instructionType: "Between";
  betweenLocationId1: string;
  betweenLocationId2: string;
}

interface InstructionOnSameLine extends IInstruction {
  instructionType: "OnSameLine";
  furthestLocationId: string;
  closestLocationId: string;
}

type Instruction =
  | InstructionAt
  | InstructionFrom
  | InstructionBetween
  | InstructionOnSameLine;

class Location {
  public id: string;
  public instruction: Instruction;

  constructor(id: string, instruction: Instruction) {
    this.id = id;
    this.instruction = instruction;
  }

  public static fromInstructionString(
    instructionString: string,
  ): Location | null {
    const splitInstructionString = instructionString.split(" ");

    //console.log(splitInstructionString);

    if (splitInstructionString.length < 1) {
      return null;
    }

    const id = splitInstructionString[0];

    if (instructionString.indexOf("at") > 0) {
      if (splitInstructionString.length !== 4) {
        return null;
      }

      const posString = splitInstructionString[3];
      const posStringSplit = posString.split(",");

      if (posStringSplit.length !== 2) {
        return null;
      }

      const x = Number.parseInt(posStringSplit[0]);
      const y = Number.parseInt(posStringSplit[1]);

      return new Location(id, {
        instructionType: "At",
        x,
        y,
      });
    } else if (instructionString.indexOf("from") > 0) {
      if (splitInstructionString.length !== 5) {
        return null;
      }

      const fromLocationId = splitInstructionString[4];

      const posString = splitInstructionString[2];
      const posStringSplit = posString.split(",");

      if (posStringSplit.length !== 2) {
        return null;
      }

      const dx = Number.parseInt(posStringSplit[0]);
      const dy = Number.parseInt(posStringSplit[1]);

      return new Location(id, {
        instructionType: "From",
        fromLocationId,
        dx,
        dy,
      });
    } else if (instructionString.indexOf("between") > 0) {
      if (splitInstructionString.length !== 6) {
        return null;
      }

      const betweenLocationId1 = splitInstructionString[3];
      const betweenLocationId2 = splitInstructionString[5];

      return new Location(id, {
        instructionType: "Between",
        betweenLocationId1,
        betweenLocationId2,
      });
    }

    return null;
  }
}

function twoInstructionsCanBeSimplified(
  instruction1: Instruction,
  instruction2: Instruction,
): boolean {
  if (
    instruction1.instructionType === "From" &&
    instruction2.instructionType === "From"
  ) {
    return (
      instruction1.dx === instruction2.dx && instruction1.dy === instruction2.dy
    );
  }
  if (
    instruction1.instructionType === "OnSameLine" &&
    instruction2.instructionType === "OnSameLine"
  ) {
    return instruction1.furthestLocationId === instruction2.furthestLocationId;
  }

  return false;
}

function findLocationPos(
  locationId: string,
  locationMap: Map<string, Location>,
): { x: number; y: number } | null {
  const location = locationMap.get(locationId);

  if (!location) {
    return null;
  }

  console.log(`Finding pos of location ${locationId}`);
  console.log(location);

  switch (location.instruction.instructionType) {
    case "At":
      return { x: location.instruction.x, y: location.instruction.y };

    case "From":
      const fromPos = findLocationPos(
        location.instruction.fromLocationId,
        locationMap,
      );

      if (!fromPos) {
        return null;
      }

      return {
        x: fromPos.x + location.instruction.dx,
        y: fromPos.y + location.instruction.dy,
      };

    case "Between":
      const betweenPos1 = findLocationPos(
        location.instruction.betweenLocationId1,
        locationMap,
      );

      const betweenPos2 = findLocationPos(
        location.instruction.betweenLocationId2,
        locationMap,
      );

      if (!betweenPos1 || !betweenPos2) {
        return null;
      }

      return {
        x: (betweenPos1.x + betweenPos2.x) / 2,
        y: (betweenPos1.y + betweenPos2.y) / 2,
      };

    case "OnSameLine":
      const furthestPos = findLocationPos(
        location.instruction.furthestLocationId,
        locationMap,
      );

      const closestPos = findLocationPos(
        location.instruction.closestLocationId,
        locationMap,
      );

      if (!furthestPos || !closestPos) {
        return null;
      }

      return {
        x: closestPos.x * 2 - furthestPos.x,
        y: closestPos.y * 2 - furthestPos.y,
      };
  }
}

function challenge1() {
  //Reading file
  fs.readFile("./input_challenge1.txt").then((buffer) => {
    const instructionsString = buffer.toString().split("\r\n");

    const locationMap: Map<string, Location> = new Map<string, Location>();

    for (let index = 0; index < instructionsString.length; index++) {
      const instructionString = instructionsString[index];

      const location = Location.fromInstructionString(instructionString);

      if (!location) {
        console.error(`A problem occured when parsing ${instructionString}`);
        continue;
      }

      locationMap.set(location.id, location);
    }

    const shovelPos = findLocationPos("SHOVEL", locationMap);

    console.log(`RESULT CHALLENGE 1 : ${shovelPos?.x},${shovelPos?.y}`);
  });
}

function challenge2() {
  //Reading file
  fs.readFile("./input_challenge2.txt").then((buffer) => {
    const instructionsString = buffer.toString().split("\r\n");

    const locationMap: Map<string, Location> = new Map<string, Location>();

    for (let index = 0; index < instructionsString.length; index++) {
      const instructionString = instructionsString[index];

      const location = Location.fromInstructionString(instructionString);

      if (!location) {
        console.error(`A problem occured when parsing ${instructionString}`);
        continue;
      }

      locationMap.set(location.id, location);
    }

    const locationsToAdd: Location[] = [];

    for (const location of locationMap.values()) {
      if (location.instruction.instructionType === "Between") {
        if (!locationMap.has(location.instruction.betweenLocationId1)) {
          // console.log(
          //   "Between1 Missing",
          //   location.instruction.betweenLocationId1,
          // );
          locationsToAdd.push(
            new Location(location.instruction.betweenLocationId1, {
              instructionType: "OnSameLine",
              closestLocationId: location.id,
              furthestLocationId: location.instruction.betweenLocationId2,
            }),
          );
        }
        if (!locationMap.has(location.instruction.betweenLocationId2)) {
          // console.log(
          //   "Between2 Missing",
          //   location.instruction.betweenLocationId2,
          // );
          locationsToAdd.push(
            new Location(location.instruction.betweenLocationId2, {
              instructionType: "OnSameLine",
              closestLocationId: location.id,
              furthestLocationId: location.instruction.betweenLocationId1,
            }),
          );
        }
      }
      if (location.instruction.instructionType === "From") {
        if (!locationMap.has(location.instruction.fromLocationId)) {
          //console.log("From Missing", location.instruction.fromLocationId);
          locationsToAdd.push(
            new Location(location.instruction.fromLocationId, {
              instructionType: "From",
              fromLocationId: location.id,
              dx: -location.instruction.dx,
              dy: -location.instruction.dy,
            }),
          );
        }
      }
    }

    for (let index = 0; index < locationsToAdd.length; index++) {
      const locationToAdd = locationsToAdd[index];
      if (locationMap.has(locationToAdd.id)) {
        if (
          twoInstructionsCanBeSimplified(
            locationMap.get(locationToAdd.id)!.instruction,
            locationToAdd.instruction,
          )
        ) {
          console.log(
            `Location ${locationToAdd.id} has two instrutions that can be simplified`,
          );
          console.log(locationMap.get(locationToAdd.id)?.instruction);
          console.log(locationToAdd.instruction);
        }
      }

      locationMap.set(locationToAdd.id, locationToAdd);
    }

    //const XPos = findLocationPos("X", locationMap);

    //console.log(`RESULT CHALLENGE 1 : ${XPos?.x},${XPos?.y}`);
  });
}

//challenge1(); //10475,11012;
challenge2();
