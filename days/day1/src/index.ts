import fs from "fs/promises";

function getRankedValuesAndFrequencies(
  numberList: number[],
  mostFrequentFirst: boolean = true
): { frequency: number; value: number }[] {
  const occurenceMap: Map<number, number> = new Map<number, number>();

  for (let index = 0; index < numberList.length; index++) {
    const value = numberList[index];
    if (value !== null) {
      occurenceMap.set(
        value,
        occurenceMap.has(value) ? occurenceMap.get(value)! + 1 : 1
      );
    }
  }

  const rankedValuesByFrequencies: { frequency: number; value: number }[] = [];

  for (const [valueToRank, freqToRank] of occurenceMap.entries()) {
    let didInsert = false;
    for (let index = 0; index < rankedValuesByFrequencies.length; index++) {
      const { frequency } = rankedValuesByFrequencies[index];
      if (mostFrequentFirst) {
        if (freqToRank > frequency) {
          rankedValuesByFrequencies.splice(index, 0, {
            frequency: freqToRank,
            value: valueToRank,
          });
          didInsert = true;
          break;
        }
      } else {
        if (freqToRank < frequency) {
          rankedValuesByFrequencies.splice(index, 0, {
            frequency: freqToRank,
            value: valueToRank,
          });
          didInsert = true;
          break;
        }
      }
    }
    if (!didInsert) {
      rankedValuesByFrequencies.push({
        frequency: freqToRank,
        value: valueToRank,
      });
    }
  }

  return rankedValuesByFrequencies;
}

function challenge1() {
  //Reading file
  fs.readFile("./input_challenge1.txt").then((buffer) => {
    const valuesStrings = buffer.toString().split("\n");

    const values: number[] = [];

    for (let index = 0; index < valuesStrings.length; index++) {
      const valueString = valuesStrings[index];
      const value = Number.parseInt(valueString);
      if (value !== null && !Number.isNaN(value)) {
        values.push(value);
      }
    }

    const rankedValuesByFrequencies = getRankedValuesAndFrequencies(values);

    if (rankedValuesByFrequencies.length >= 3) {
      console.log(
        "3 most common values",
        ": \n",
        rankedValuesByFrequencies[0],
        rankedValuesByFrequencies[1],
        rankedValuesByFrequencies[2]
      );
      console.log(
        `RESULT CHALLENGE 1 : ${
          rankedValuesByFrequencies[0].value *
          rankedValuesByFrequencies[1].value *
          rankedValuesByFrequencies[2].value
        }`
      );
    }
  });
}

function challenge2() {
  //Reading file
  fs.readFile("./input_challenge2.txt").then((buffer) => {
    const valuesStrings = buffer.toString().split("\n");
    const values: number[] = [];

    //Parsing the numbers
    for (let index = 0; index < valuesStrings.length; index++) {
      const valueString = valuesStrings[index];
      const value = Number.parseInt(valueString);
      if (value !== null && !Number.isNaN(value)) {
        values.push(value);
      }
    }

    const rankedValuesByFrequencies = getRankedValuesAndFrequencies(
      values,
      false
    );

    if (rankedValuesByFrequencies.length >= 3) {
      console.log(
        "3 least common values",
        ": \n",
        rankedValuesByFrequencies[0],
        rankedValuesByFrequencies[1],
        rankedValuesByFrequencies[2]
      );
      console.log(
        `RESULT CHALLENGE 2: ${
          rankedValuesByFrequencies[0].value *
          rankedValuesByFrequencies[1].value *
          rankedValuesByFrequencies[2].value
        }`
      );
    }
  });
}

challenge1();
challenge2();
