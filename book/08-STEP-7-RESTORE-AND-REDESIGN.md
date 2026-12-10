# 08 — Step 7: Restore and Redesign

## Two different jobs

**Restoration** means bringing a damaged document closer to its original appearance.
**Redesign** means changing its appearance while keeping its content.

They share the first three layers of the pipeline and diverge in layer 3.

## Restoration workflow

1. **Audit the damage.** Is it missing pixels, staining, tears, skew, colour cast, or low resolution? Write each one down.
2. **Extract the best source available.** If there are multiple scans, use the best one, not the most convenient.
3. **Deskew and crops.** Straighten the page before doing anything else. Every later coordinate depends on it.
4. **Decide what cannot be recovered.** A torn corner with no information is gone. Mark it; do not paint plausible content.
5. **Fix global problems first.** Colour cast and exposure affect everything; fix them before local repairs.
6. **Fix local problems second.** Remove stains and scratches with small masks.
7. **Never invent text.** If a word is destroyed, leave a marker. Reconstruction is not fiction.
8. **Keep an untouched master.** Never edit the only copy.

### What upscaling can and cannot do

Lanczos3 interpolation makes a larger image with smoother edges. It cannot recover a letter that was never resolved. AI-based super-resolution can guess plausible detail, but the guess is not evidence about the original. For archival work, prefer honest interpolation over confident invention.

## Redesign workflow

1. **Complete the data model first.** You cannot redesign what you have not catalogued.
2. **Keep `id` values stable.** A label keeps its id even if it moves or is restyled.
3. **Change one dimension at a time.** Type scale, colour, spacing and geometry are separate decisions.
4. **Preserve reading order.** If the original was a bottom-up hierarchy, the redesign must still read bottom-up unless you deliberately change it.
5. **Keep both outputs.** Export the original-fidelity master and the redesign. Never destroy the source look.
6. **Document every change.** A short changelog in the repository is enough.

## A practical redesign table

| Element | Safe to change | Risky to change |
|---|---|---|
| Colour palette | Yes, if tier identity survives | Removing colour coding from a colour-coded chart |
| Type family | Yes, if hierarchy survives | Mixing many families until levels blur |
| Shape geometry | Yes, if nesting survives | Changing overlap order so the pyramid no longer reads as a stack |
| Labels | No, unless translating | Renaming a term and implying a different claim |
| Reading order | Only deliberately | Accidental re-ordering by reflowing boxes |
| Icons | Yes, with pure SVG replacements | Tracing artifacts that look like errors |

## Versioning

Use three directories:

```
assets/source/     untouched extraction
assets/out/        generated masters
assets/icons/      traced + vector icons
```

Commit the data model and the generated SVGs. Commit the 8K PNGs only if your storage allows; they are large. A tag such as `v1-fidelity` and `v1-vector` makes it clear what a release contains.

## Working with a client who says "make it better"

Ask one question: *better for what?*

- Better for printing → fidelity master, larger width, colour-managed PDF.
- Better for editing → vector mode, typed data, clean SVG icons.
- Better for accessibility → add a transcription document and alt-text descriptions.
- Better for a new brand → redesign, keeping the data model intact.

"Better" is not a specification until you attach it to a purpose.

## The restore/redesign checklist

- [ ] Untouched master preserved.
- [ ] Damage list written before edits.
- [ ] No invented text or detail.
- [ ] Both original and new outputs exported.
- [ ] Changelog written.
- [ ] Reading order verified in the redesign.

Continue to [09 — Any Document](09-ANY-DOCUMENT.md).
