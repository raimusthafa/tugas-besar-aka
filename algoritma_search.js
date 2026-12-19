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

        return this.binarySearchRecursive(
            dataArray,
            keyword,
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

        const midValue = arr[mid]?.[field];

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
        } else {
            // ke kanan jika nilai tengah lebih kecil dari target
            return this.binarySearchRecursive(arr, target, field, mid + 1, high, steps); 
        }

    }
}

// ==== linear search ====

export class LinearSearch extends SearchStrategy {

    search(dataArray, keyword, field = "Product_Name") {

        let steps = 0;

        for (let i = 0; i < dataArray.length; i++) {
            steps++;

            const currentValue = dataArray[i][field];

            if (currentValue === keyword) {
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