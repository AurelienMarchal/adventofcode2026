import fs from "fs/promises";

const COLORS = "roygbv";

function findMinSequenceForBarCode(barcode: string): string {
  let colorsInBarcode = "";

  for (let index = 0; index < barcode.length; index++) {
    const color = barcode[index];

    if (color === "?") {
      continue;
    }

    if (colorsInBarcode.indexOf(color) < 0) {
      colorsInBarcode += color;
    }
  }

  //console.log("colorsInBarcode : " + colorsInBarcode);

  //easy solutions
  if (colorsInBarcode.length === 0) {
    //barcode is only ?
    return "r";
  }
  if (colorsInBarcode.length === 1) {
    //only one color in barcode
    return colorsInBarcode;
  }
  if (colorsInBarcode.length === barcode.length) {
    //no ?
    return barcode;
  }

  let sequencesTested = 0;
  let sequenceLength = colorsInBarcode.length;
  //Starting with all possible sequence of length colorsInBarcode.length with at least of letter of each
  while (sequenceLength <= barcode.length) {
    // console.log(
    //   `Searching for all possible sequences of lenght ${sequenceLength}`
    // );
    for (const possibleSequence of getAllPossileSequenceCombinationsOfSize(
      colorsInBarcode,
      barcode.length,
      sequenceLength,
    )) {
      //console.log("Possible sequence : " + possibleSequence);
      sequencesTested++;
      //The first found has the min length
      if (isSequenceOfInstructionValid(barcode, possibleSequence)) {
        console.log(
          `Found min sequence with (${sequencesTested}) sequences tested`,
        );
        return possibleSequence;
      }
    }

    //console.log(`Number of sequences tested ${sequencesTested}`);

    sequenceLength++;
  }

  return "";
}

function findMinSequenceForBarCode_v2(barcode: string): string {
  let colorsInBarcode = "";

  for (let index = 0; index < barcode.length; index++) {
    const color = barcode[index];

    if (color === "?") {
      continue;
    }

    if (colorsInBarcode.indexOf(color) < 0) {
      colorsInBarcode += color;
    }
  }

  //console.log("colorsInBarcode : " + colorsInBarcode);

  //easy solutions
  if (colorsInBarcode.length === 0) {
    //barcode is only ?
    return "r";
  }
  if (colorsInBarcode.length === 1) {
    //only one color in barcode
    return colorsInBarcode;
  }
  if (colorsInBarcode.length === barcode.length) {
    //no ?
    return barcode;
  }

  let minSequenceWithUnknown: string = "";
  let atLeastOneColor: boolean = false;

  for (let index = 0; index < barcode.length; index++) {
    const barcodeColor = barcode[index];

    minSequenceWithUnknown += barcodeColor;

    if (barcodeColor !== "?") {
      atLeastOneColor = true;
    }
    // For challenge1 correct answer remove atLeastOneColor
    // Couldn't find a answer that fit both challenge1 and challenge2 perfectly :(
    if (
      minSequenceWithUnknown.length >= colorsInBarcode.length &&
      atLeastOneColor &&
      isSequenceOfInstructionValid(barcode, minSequenceWithUnknown)
    ) {
      break;
    }
  }

  let finalMinSequence = "";

  let sequencesTested = 0;

  while (!isSequenceOfInstructionValid(barcode, finalMinSequence)) {
    //console.log(`Min sequence with ? : ${minSequenceWithUnknown}`);
    sequencesTested++;
    finalMinSequence = "";

    for (let i1 = 0; i1 < minSequenceWithUnknown.length; i1++) {
      const sequenceColor = minSequenceWithUnknown[i1];
      if (sequenceColor !== "?") {
        finalMinSequence += sequenceColor;
        continue;
      }

      //test all possible colors to replace the ?
      for (let i2 = 0; i2 < colorsInBarcode.length; i2++) {
        const colorInBarcode = colorsInBarcode[i2];
        const sequenceToTest =
          finalMinSequence +
          colorInBarcode +
          minSequenceWithUnknown.slice(i1 + 1);

        sequencesTested++;
        //console.log(`Sequence to test : ${sequenceToTest}`);
        if (isSequenceOfInstructionValid(barcode, sequenceToTest)) {
          finalMinSequence += colorInBarcode;
          break;
        }
      }
    }

    minSequenceWithUnknown += "?";
  }

  console.log(
    `v2 Found min sequence with (${sequencesTested}) sequences tested`,
  );

  return finalMinSequence;
}

function* getAllPossileSequenceCombinationsOfSize(
  colorsInBarcode: string,
  barcodeLength: number,
  sequenceLength: number,
): Generator<string> {
  const nbOfDifferentLetters = colorsInBarcode.length;

  if (sequenceLength > barcodeLength) {
    return;
  }
  if (sequenceLength < nbOfDifferentLetters) {
    return;
  }

  //if sequenceLength = 3 sequenceIndexes = [0, 0, 0]
  const sequenceIndexes: number[] = Array.from(
    { length: sequenceLength },
    () => 0,
  );

  //console.log(sequenceIndexes);

  while (true) {
    sequenceIndexes[0] += 1;

    for (let index = 0; index < sequenceLength; index++) {
      if (sequenceIndexes[index] >= nbOfDifferentLetters) {
        if (index === sequenceLength - 1) {
          //finished
          //console.log("Finished for sequences of size " + sequenceLength);
          return;
        }
        sequenceIndexes[index] = 0;
        sequenceIndexes[index + 1] += 1;
      }
    }

    //Check if every index is a least present one time
    const indexSet = new Set(sequenceIndexes);

    //console.log(sequenceIndexes);

    if (indexSet.size === nbOfDifferentLetters) {
      yield sequenceIndexes.map((index) => colorsInBarcode[index]).join("");
    }
  }
}

function isSequenceOfInstructionValid(
  barcode: string,
  sequence: string,
): boolean {
  const sequenceLength = sequence.length;
  if (sequenceLength > barcode.length || sequenceLength === 0) {
    return false;
  }

  for (let index = 0; index < barcode.length; index++) {
    const barcodeColor = barcode[index];
    const sequenceColor = sequence[index % sequenceLength];
    if (!barcodeColor) {
      console.error("Something went wrong");
      return false;
    }

    if (barcodeColor === "?") {
      continue;
    }
    if (sequenceColor === "?") {
      continue;
    }
    if (barcodeColor !== sequenceColor) {
      return false;
    }
  }

  return true;
}

function challenge1() {
  //Reading file
  fs.readFile("./input_challenge1.txt").then((buffer) => {
    let totalCost = 0;
    const barcodes = buffer.toString().split("\n");

    for (let index = 0; index < barcodes.length; index++) {
      const barcode = barcodes[index];
      const minSequence = findMinSequenceForBarCode(barcode);
      //const minSequence_v2 = findMinSequenceForBarCode_v2(barcode);
      totalCost += minSequence.length;
      console.log(
        `One of min sequences for barcode [${barcode}] is [${minSequence}] with a cost of (${minSequence.length}). Total cost (${totalCost})`,
      );
    }

    console.log(`RESULT CHALLENGE 1 : ${totalCost}`);
  });
}

function challenge2() {
  //Reading file
  fs.readFile("./input_challenge2.txt").then((buffer) => {
    let totalCost = 0;
    const barcode = buffer.toString().replaceAll("\n", "");

    // const barcode =
    //   "rro???g?g?????r???????g???yy?v?o???vb?g???y??v?or????r?o????????r??v?r";

    const minSequence = findMinSequenceForBarCode_v2(barcode);
    totalCost += minSequence.length;
    console.log(
      `One of min sequences for barcode with length [${barcode.length}] is [${minSequence}] with a cost of (${minSequence.length}). Total cost (${totalCost})`,
    );

    console.log(`RESULT CHALLENGE 2 : ${totalCost}`);
  });
}

challenge1(); //8101
challenge2(); //1628
