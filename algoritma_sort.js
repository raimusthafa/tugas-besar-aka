function normalizeValue(value) {
    return String(value ?? "").trim().toLowerCase();
}

export class Sorter {

    static mergeSort(arr, field = "Product_Name") {

        if (arr.length <= 1) {
            return arr;
        }

        const mid = Math.floor(arr.length / 2);

        const left = this.mergeSort(
            arr.slice(0, mid),
            field
        );

        const right = this.mergeSort(
            arr.slice(mid),
            field
        );

        return this.merge(left, right, field);
    }

    static merge(left, right, field) {

        const result = [];

        let i = 0;
        let j = 0;

        while (i < left.length && j < right.length) {

            const valueLeft = normalizeValue(left[i][field]);
            const valueRight = normalizeValue(right[j][field]);

            if (valueLeft <= valueRight) {

                result.push(left[i]);
                i++;

            } else {

                result.push(right[j]);
                j++;
            }
        }

        while (i < left.length) {
            result.push(left[i]);
            i++;
        }

        while (j < right.length) {
            result.push(right[j]);
            j++;
        }

        return result;
    }
}