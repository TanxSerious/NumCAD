<p align="center">
  <img src="assets/numcad-hero.gif" alt="NumCAD: numerical repair, complex CAD models, and a structural complexity spectrum" width="100%">
</p>

# Numbers Matter: Rethinking Numerical Reasoning for CAD Generation

Zhenshan Tan, Kesen Zhao, Zhouli Yu, Xianyi Chen, Ran Chen, Qi Cui, Qi Guo, Tianrun Chen, Deyi Ji, Qi Zhu, Lanyun Zhu, Xingyu Zhu, Yi Tan, Cheng Chen

[Paper (PDF)](assets/NumCAD-paper.pdf) · [Interactive project page](https://tanxserious.github.io/NumCAD/)

## Video

[![Watch the NumCAD method video](assets/video-poster.jpg)](video/numcad-method-web.mp4)

[▶ Watch the promotional video](video/numcad-method-web.mp4)

## Abstract

Recent advances in multimodal large language models have enabled the generation of executable parametric CAD programs from images, combining modeling operations with numerical parameters. Yet, knowing which operations to perform is not enough to reconstruct the correct geometry; the numerical parameters determine what these operations actually construct. Unlike ordinary text, CAD numbers are continuous and spatially interdependent, jointly defining the final 3D shape. While existing methods largely focus on planning modeling operations, numerical parameters are still commonly predicted as text tokens, without fully capturing their underlying structure. To address this, we propose NumCAD, which models numerical structure both across parameters and within individual values. First, we propose a Numeric Structure-Aware Loss that incorporates numerical proximity and place-value information into token-level supervision through digit-wise interval distances. Second, we introduce a Numeric Blueprint that establishes the coarse spatial layout of each construction step in a canonical coordinate system, guiding precise parameter generation. Furthermore, we leverage the executability of CAD programs to develop geometry-feedback-guided self-distillation, which selects high-quality construction trajectories through geometric verification and distills them back into the model. Experimental results show that our method outperforms existing approaches conditioned on both multi-view images and point clouds, despite using only a single image as input.

## Method

![Overview of NumCAD from Figure 2 of the paper](assets/method.png)

The figure shows the complete paper method. 

## Training and testing

Use Linux, Python 3.10+, CUDA GPUs, a local Qwen3-VL base checkpoint, and a compatible FlashAttention 2 installation. Install the package from the repository root:

```bash
pip install -e ".[blueprint]"
```

Prepare the merged training JSON and image root described below. Set the required training variables listed at the top of `train_merged.sh` for your environment, then run:

```bash
export MODEL=./models/base
export DATA=./data/merged_train.json
export IMG=./data/merged_root
export OUT=./outputs/run
bash train_merged.sh
```

Generate CAD programs with the trained model:

```bash
python hf_generate_cad.py \
  --model ./outputs/run \
  --processor ./models/base \
  --question-file ./data/questions.jsonl \
  --image-folder ./data/test_images \
  --answers-file ./outputs/predictions.jsonl
```

The test file is JSONL with `question_id`, `image` (relative to `./data/test_images`), and `text` in each line. The output is JSONL with the generated CAD program in `text`.

## Data layout

Place your own data under `data/`.

```text
data/
├── deepcad.json
├── fusion.json
├── recode.json
├── deepcad_images/
├── fusion_images/
├── recode_images/
├── merged_train.json
├── merged_root/
├── questions.jsonl
└── test_images/
```
