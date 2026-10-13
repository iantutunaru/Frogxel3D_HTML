// Open experiments. Each entry is a flag that code tests as `EXP.<flag>`, false in every build except
// `node tools/build.mjs --exp <id>`. Adopting an experiment deletes its entry and the `EXP.<flag>` tests, keeping
// the flagged code; rejecting deletes the entry and the flagged code. `node tools/new-experiment.mjs` adds entries.
//
//   id     '<source build>.<NN>', e.g. '40.03' for X40.03; the source build is BUILD.build
//   flag   camelCase name used in code as EXP.<flag>
//   slug   file name part: prototypes/40-experiment-03-<slug>.html
//   title  register and spec title
export default [
  {id: '41.01', flag: 'hqRoom', slug: 'hq-room', title: 'Campaign HQ room'},
  {id: '41.02', flag: 'statusStrip', slug: 'status-strip', title: 'Lobby status strip'},
];
