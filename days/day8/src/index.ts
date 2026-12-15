function findPassword(
  seed: string,
  passwordStart: number,
  passwordLength: number,
): string {
  let longString = seed.toString();
  let step = 0;

  const passwordStartIndex = passwordStart - 1;

  while (
    longString.length < passwordStartIndex + passwordLength - 1 &&
    step < 10000
  ) {
    const letters = longString.substring(step, step * 2 + 1);

    longString += letters.split("").reverse().join("");

    step++;

    //console.log("Step", step, "");
    //console.log(longString);
  }

  return longString.substring(
    passwordStartIndex,
    passwordStartIndex + passwordLength,
  );
}

function findLetterOfIndex(seed: string, index: number): string {
  const s = seed.length;
  if (index < s) {
    return seed[index];
  }

  const step = Math.floor((-1 + Math.sqrt(1 - 8 * (s - index))) / 2);

  const firstIndexOfStep = s + (step * (step + 1)) / 2;

  const rankInStep = index - firstIndexOfStep;

  const nbOfLetterInStep = step + 1;

  const sourceIndex = nbOfLetterInStep - rankInStep - 1 + step;

  // console.log(
  //   `Step : ${step + 1} | First index of step : ${firstIndexOfStep} | Source index : ${sourceIndex} `,
  // );

  return findLetterOfIndex(seed, sourceIndex);
}

function findPassword_v2(
  seed: string,
  passwordStart: number,
  passwordLength: number,
): string {
  const passwordStartIndex = passwordStart - 1;
  let password = "";

  for (
    let index = passwordStartIndex;
    index < passwordStartIndex + passwordLength;
    index++
  ) {
    password += findLetterOfIndex(seed, index);
  }

  return password;
}

function challenge1() {
  const password = findPassword("kjfvqbtp", 1506, 16);

  console.log(`RESULT CHALLENGE 1 : ${password}`);
}

function challenge2() {
  const password = findPassword_v2("kjfvqbtp", 100000000001506, 16);

  console.log(`RESULT CHALLENGE 2 : ${password}`);
}

challenge1(); //tbqvkptbqjfqvftb;
challenge2(); //fkpttfvqjfkpqbqj
