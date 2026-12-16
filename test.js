import { runBenchmark } from "./benchmark.js";

for (const field of ["Product_Name", "Product_ID"]) {
    console.log("Pencarian berdasarkan", field);
    console.table(runBenchmark(field));
}