# TokWatt: how much electricity does one question to an AI use?

An interactive website that explains the energy use of AI to a general audience, with the analysis notebook behind it. It compares **134 estimates** from **13 sources** across **19 uses** of AI.

**[Open the live site](https://takawat-dashbaord.vercel.app)**

![The 19 uses of AI, ranked by energy](assets/echelle.gif)

## Main findings

- **A short chatbot question uses about 0.34 Wh**, with estimates from 0.16 to 0.99 Wh. About 65 questions equal one phone charge.
- **The type of use matters most.** A coding session with an agent uses about 943 times more than a short question.
- **The country matters too.** The same question emits 23 times more CO₂ on Algeria's grid than on Norway's.
- **Sources disagree**, partly because some count only the chips while others include cooling and idle machines.

## What's on the site

- Interactive charts, 3D views and maps
- A calculator for your own daily AI use, by country
- A glossary and a section on the limits of the data

## Run it

The site is static and needs no build step:

```bash
git clone https://github.com/ramisli23/Takawat-dashbaord.git
cd Takawat-dashbaord
python3 -m http.server 8000
```

Then open http://localhost:8000. The charts load Plotly from a CDN, so you need an internet connection.

| Path | Content |
|---|---|
| `index.html`, `assets/` | The website |
| `TokWatt_Advanced_Analysis-6.ipynb` | The analysis, in French, which generates the site |

The notebook reads 10 tables from a `data/` folder that is not in this repository, so you can read it here but not run it again.

## Limitations

- One source provides 91 of the 134 estimates (68%) and had not been peer-reviewed when the site was written.
- Some uses are very uncertain: estimates for video range from 4 to 944 Wh.
- Estimates were adjusted to be comparable, but they do not all measure the same thing. Read the ranges, not only the central values.
