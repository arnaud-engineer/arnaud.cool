# arnaud-cool
 

## Versions française et anglaise

`index.html` sert la page française et constitue le modèle commun. Les traductions
anglaises sont dans `translations.js`. Après une modification de la page ou de ses
traductions, régénérer et inclure `en/index.html` dans le même commit.

```sh
node scripts/build-languages.cjs
node scripts/build-languages.cjs --check
```

La prévisualisation se fait depuis un serveur HTTP lancé à la racine du dépôt.
