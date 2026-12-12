from pathlib import Path
from textwrap import wrap

from matplotlib import pyplot as plt


ROOT = Path(__file__).resolve().parent
source = ROOT / "PROJECT_SUMMARY_ENGLISH.md"
output_path = ROOT / "Dragon_Real_Estate_Project_Summary.pdf"


def main():
    fig = plt.figure(figsize=(8.27, 11.69))
    fig.patch.set_facecolor("white")
    y = 0.94

    for block in source.read_text(encoding="utf-8").strip().split("\n\n"):
        if block.startswith("# "):
            fig.text(0.085, y, block[2:], va="top", fontsize=24, color="#183d32")
            y -= 0.075
        elif block.startswith("## "):
            fig.text(0.085, y, block[3:], va="top", fontsize=14, fontweight="bold")
            y -= 0.042
        else:
            lines = wrap(" ".join(block.splitlines()), width=82, break_long_words=False)
            for line in lines:
                link = line if line.startswith("https://") else None
                color = "#245d46" if link else "#28352d"
                fig.text(0.085, y, line, va="top", fontsize=11, color=color, url=link,
                         parse_math=False)
                y -= 0.023
            y -= 0.025

    fig.savefig(output_path, format="pdf")
    plt.close(fig)
    print(f"PDF created successfully: {output_path}")


if __name__ == "__main__":
    main()
