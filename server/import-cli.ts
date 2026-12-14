import { importLibrary } from "./import.ts";
import { dataDirectory } from "./repository.ts";

const [, , folder, version] = process.argv;
if (!folder || !version) throw Error("Cú pháp npm run import:catalog -- thư-mục phiên-bản");
const count = await importLibrary(folder, dataDirectory(), version);
console.log(`Đã chuẩn bị ${count} PDF. Đặt CATALOG_VERSION=${version} rồi khởi động lại.`);
