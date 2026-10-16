// Open experiments. Each entry is a flag that code tests as `EXP.<flag>`, false in every build except
// `node tools/build.mjs --exp <id>`. Adopting an experiment deletes its entry and the `EXP.<flag>` tests, keeping
// the flagged code; rejecting deletes the entry and the flagged code. `node tools/new-experiment.mjs` adds entries.
//
//   id     '<source build>.<NN>', e.g. '40.03' for X40.03; the source build is BUILD.build
//   flag   camelCase name used in code as EXP.<flag>
//   slug   file name part: prototypes/40-experiment-03-<slug>.html
//   title  register and spec title
//   with   optional: ids of open experiments this one is built on; its builds turn them on too
export default [
  {id: '42.01', flag: 'mashMelee', slug: 'mash-friendly-melee', title: 'Mash-friendly melee and match rules'},
  {id: '42.02', flag: 'csRework', slug: 'character-select-rework', title: 'Character select rework', with: ['42.01']},
  {id: '42.03', flag: 'menuStage', slug: 'menu-stage', title: 'Menu stage', with: ['42.01', '42.02']},
  {id: '42.04', flag: 'padIcons', slug: 'pad-icons', title: 'Pad icon prompts', with: ['42.01', '42.02', '42.03']},
  {id: '42.05', flag: 'uiStage', slug: 'ui-stage', title: 'UI stage scaling', with: ['42.01', '42.02', '42.03', '42.04']},
  {id: '42.06', flag: 'settingsRework', slug: 'settings-rework', title: 'Settings: Basic and Advanced on the stage', with: ['42.01', '42.02', '42.03', '42.04', '42.05']},
];
