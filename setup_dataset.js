function createRandom(seed = 12345) {

    let state = seed;

    return function () {

        state = (state * 16807) % 2147483647;

        return (state - 1) / 2147483646;
    };
}

function sampleDataset(originalData, size, random) {

    const pool = [...originalData];

    // Fisher-Yates Shuffle manual
    for (let i = pool.length - 1; i > 0; i--) {

        const j = Math.floor(random() * (i + 1));

        const temp = pool[i];

        pool[i] = pool[j];
        pool[j] = temp;
    }

    return pool.slice(0, size);
}

function bootstrapDataset(originalData, size, random) {
    const result = [];

    for (let i = 0; i < size; i++) {
        const randomIndex = Math.floor(random() * originalData.length);
        const item = originalData[randomIndex];

        result.push({
            ...item,
            Product_Name: `${item.Product_Name} #${i + 1}`
        });
    }

    return result;
}

function generateTestDataset(originalData, size, seed) {

    const random = createRandom(seed);

    if (size <= originalData.length) {

        return sampleDataset(
            originalData,
            size,
            random
        );
    }

    return bootstrapDataset(
        originalData,
        size,
        random
    );
}