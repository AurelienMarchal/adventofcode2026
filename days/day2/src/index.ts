import fs from "fs/promises";

const WAYPOINTS = "roygbv";

type WAYPOINT = "r" | "o" | "y" | "g" | "b" | "v";

const waypointOrder: Record<WAYPOINT, number> = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
};

function distanceBetweenWaypoints(start: WAYPOINT, end: WAYPOINT): number {
  const startPos = waypointOrder[start];
  const endPos = waypointOrder[end];

  const dist = endPos - startPos;

  if (dist <= 0) {
    return endPos + 6 - startPos;
  }
  return dist;
}

function runProgram(program: string): number {
  let distance = 0;
  let lastWayPoint: WAYPOINT = "r";
  for (let index = 0; index < program.length; index++) {
    const targetWayPoint: WAYPOINT = program[index] as WAYPOINT;
    if (!(targetWayPoint in waypointOrder)) {
      continue;
    }

    distance =
      distance + distanceBetweenWaypoints(lastWayPoint, targetWayPoint);
    lastWayPoint = targetWayPoint;
  }

  return distance;
}

function runProgramForMaxDistance(program: string): number {
  let distance = 0;
  let lastWayPoint: WAYPOINT = "r";
  //copy
  let programLeft = `${program}`;

  let newProgram = "";

  let waypointsLeft: WAYPOINT[] = ["r", "o", "y", "g", "b", "v"];

  while (programLeft.length > 0) {
    //repeat waypoint if possible
    const index = programLeft.indexOf(lastWayPoint);

    if (index < 0) {
      //No more of this type of waypoint

      //remove the current one from the waypointsLeft list
      const indexWaypointLeft = waypointsLeft.indexOf(lastWayPoint);
      if (indexWaypointLeft < 0) {
        //something went wrong
        return -1;
      }
      waypointsLeft.splice(indexWaypointLeft, 1);

      if (waypointsLeft.length === 0) {
        //finished
        return distance;
      }

      //console.log(waypointsLeft);

      //Finding the waypoint with the biggest distance

      let newWaypoint: WAYPOINT = lastWayPoint;
      let maxDistance = -1;
      let indexOfNewWaypoint = -1;

      for (let ind = 0; ind < waypointsLeft.length; ind++) {
        const possibleCandidate = waypointsLeft[ind];

        const dist = distanceBetweenWaypoints(lastWayPoint, possibleCandidate);
        const indexOfPossibleCandidate = programLeft.indexOf(possibleCandidate);

        //console.log("possible candidate : " + possibleCandidate);
        //console.log("dist possible candidate " + dist);

        if (indexOfPossibleCandidate >= 0 && dist > maxDistance) {
          newWaypoint = possibleCandidate;
          maxDistance = dist;
          indexOfNewWaypoint = indexOfPossibleCandidate;
        }
      }

      console.log(newWaypoint);

      if (indexOfNewWaypoint < 0) {
        //finished
        console.log(programLeft);
        return distance;
      }

      distance += maxDistance;
      //console.log("distance + " + maxDistance);
      programLeft =
        programLeft.slice(0, indexOfNewWaypoint) +
        programLeft.slice(indexOfNewWaypoint + 1);
      lastWayPoint = newWaypoint;
      newProgram += lastWayPoint;
    } else {
      //Samewaypoint
      distance += 6;
      //remove waypoint from program
      //console.log("Removing index " + index);
      programLeft = programLeft.slice(0, index) + programLeft.slice(index + 1);
      newProgram += lastWayPoint;
    }
  }

  return distance;
}

function challenge1() {
  //Reading file
  fs.readFile("./input_challenge1.txt").then((buffer) => {
    const program = buffer.toString();
    const distance = runProgram(program);

    console.log(`RESULT CHALLENGE 1 : ${distance}`);
  });
}

function challenge2() {
  //Reading file
  fs.readFile("./input_challenge2.txt").then((buffer) => {
    const program = buffer.toString();
    const distance = runProgramForMaxDistance(program);

    console.log(`RESULT CHALLENGE 2 : ${distance}`);
  });
}

challenge1();
challenge2();
