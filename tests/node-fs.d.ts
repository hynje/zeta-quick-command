// 테스트에서 public/ 파일을 읽는 데만 쓴다 (@types/node 를 들이지 않으려고 필요한 것만 선언)
declare module "node:fs" {
  export function readFileSync(path: string, encoding: "utf8"): string;
}
