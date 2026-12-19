ADDING THE EDITABLE WORKFLOW TO YOUR IEEE PAPER

1. Extract this ZIP and upload workflow_figure.tex and the entire figures folder
   to the root of the same Overleaf project as your main.tex. Keep the folder
   structure unchanged. If figures/fig5_workflow already exists, merge it and
   check before replacing files.

2. Your supplied preamble already loads the required packages:
     \usepackage{graphicx}
     \usepackage{array}
     \usepackage{amsmath,amssymb}
   No extra packages or font changes are required by this figure.

3. In the Experimental Setup and Testing Methodology section, for example after
   its introductory paragraph, add:

     The assembly and flight-test workflow is shown in Fig.~\ref{fig:workflow}.
     \input{workflow_figure}

   Do not wrap the input in another figure environment: the file already has
   the IEEE figure, caption, and label. Edit that caption or the figure content
   directly in workflow_figure.tex. The text, boxes, arrows and images are
   editable; replace an image at the same path to update it. The figure inherits
   the main paper's font and occupies one column.

4. Compile the main paper with pdfLaTeX. Compile again if the figure reference
   appears as ??. IEEEtran controls numbering and placement; the actual number
   depends on the preceding figures. Float placement and page count may change.
   Check readability and the final page count in your complete project.

This ZIP is an add-on, not a replacement for your main.tex or bibliography.
The standalone, captionless workflow package remains separate and unchanged.
