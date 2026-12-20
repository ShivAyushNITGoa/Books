EDITABLE WORKFLOW TABLE FOR THE IEEE PAPER

This add-on replaces the workflow shown as Table VII in the supplied PDF. It
uses a single IEEE column, simple table rules instead of individual boxes, and
shorter descriptions so that the image groups have more room. The 16 images,
process-to-image arrows, sequence arrows, calibration order, and safety note
are retained. The screenshots are thumbnails; their fine text may still be
small at single-column size.

1. Extract the ZIP. Upload workflow_table.tex and the figures folder to the
   same Overleaf project folder as your main.tex. Keep the folder structure.
   If the images already exist at the same paths, check before overwriting.

2. Replace the existing workflow table code (including its entire table or
   figure environment, caption, and label) or its existing workflow input with:

     \input{workflow_table}

   Do not put this command inside another table or figure environment. The new
   file supplies its own table environment, caption, and label.

3. Refer to it in the text with:

     The assembly and flight-test workflow is summarized in
     Table~\ref{tab:workflow}.

   If your old workflow used a different label, update its references or change
   the label in workflow_table.tex. LaTeX assigns the table number itself; it
   may not remain VII. The main paper already loads graphicx, array, amsmath,
   and booktabs, so no additional packages are needed.

4. Compile the main paper with pdfLaTeX and recompile for cross-references.
   The table inherits the main document's font. IEEEtran controls its position,
   and the final page count depends on the full project; check the result.

Edit the stage text and photo labels in workflow_table.tex. To update a photo,
replace its corresponding image file, or change its filename in that source.
This package does not replace main.tex, the bibliography, or the other tables.
