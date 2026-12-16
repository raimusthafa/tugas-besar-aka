function normalizeValue(value) {
    return String(value ?? "").trim().toLowerCase();
}

export class SearchStrategy {

    search(dataArray, keyword, field) {
        throw new Error(
            "Method search() harus diimplementasikan!"
        );
    }
}

export class Searcher extends SearchStrategy {

    search(dataArray, keyword, field = "Product_Name") {

        if (!Array.isArray(dataArray) || dataArray.length === 0) {
            return {
                foundData: null,
                index: -1,
                steps: 0
            };
        }

        const target = normalizeValue(keyword);

        return this.binarySearchRecursive(
            dataArray,
            target,
            field,
            0,
            dataArray.length - 1,
            0
        );
    }

    binarySearchRecursive(arr, target, field, low, high, steps) {

        // array tidak valid
        if (!Array.isArray(arr) || low > high) {
            return {
                foundData: null,
                index: -1,
                steps
            };
        }

        const mid = low + Math.floor((high - low) / 2);
        steps++;

        const midValue = normalizeValue(arr[mid]?.[field]);

        if (midValue === target) {
            return {
                foundData: arr[mid],
                index: mid,
                steps
            };
        }

        // ke kiri jika nilai tengah lebih besar dari target
        if (midValue > target) {
            return this.binarySearchRecursive(arr, target, field, low, mid - 1, steps);
        }

        // ke kanan jika nilai tengah lebih kecil dari target
        return this.binarySearchRecursive(arr, target, field, mid + 1, high, steps);
    }
}

// ==== linear search ====

export class LinearSearch extends SearchStrategy {

    search(dataArray, keyword, field = "Product_Name") {

        let steps = 0;

        const target = normalizeValue(keyword);
        for (let i = 0; i < dataArray.length; i++) {
            steps++;

            const currentValue = normalizeValue(
                dataArray[i][field]
            );

            if (currentValue === target) {
                return {
                    foundData: dataArray[i],
                    index: i,
                    steps: steps
                };
            }
        }

        return {
            foundData: null,
            index: -1,
            steps: steps
        };
    }
}