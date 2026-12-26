---
layout: archive
title: "Publications"
permalink: /publication/
author_profile: false
redirect_from:
  - /resume
---

<p style="font-size: 20px; line-height: 1.6;">You can also find my articles on my <a href="https://scholar.google.com/citations?user=jriFo4wAAAAJ&amp;hl=en">Google Scholar profile</a>.</p>

<h2 style="display: block; margin: 2.3rem 0 1.1rem; padding: 0.7rem 1.0rem; border-left: 5px solid #5274ad; border-radius: 10px; background: linear-gradient(110deg, #eef3fc 0%, #f8faff 100%); box-shadow: 0 3px 12px rgba(26, 45, 78, 0.12); color: #243651; font-size: 1.30rem; line-height: 1.35; font-weight: 700;">Selected Publications</h2>

A selection of representative work across statistical machine learning, knowledge distillation, AI, and interdisciplinary applications.

<div class="paper-cards">
<article class="paper-card pc-blue" id="paper-knowledge-cascade"><button type="button" class="pc-fig" aria-label="Enlarge the figure" data-caption="Figure 1 of the paper: log relative KL divergence of Knowledge Cascade and four baselines in density estimation, across sample sizes and dimensions."><img src="{{ '/images/papers/knowledge-cascade.jpg' | relative_url }}" alt="Figure 1 of the paper: log relative KL divergence of Knowledge Cascade and four baselines in density estimation, across sample sizes and dimensions." loading="lazy" decoding="async"></button><div class="pc-body"><p class="pc-venue">JMLR · 2026</p><h3 class="pc-title"><a href="https://www.jmlr.org/papers/v27/23-0359.html">Knowledge Cascade: Reverse Knowledge Distillation on Nonparametric Multivariate Functional Estimation</a></h3><p class="pc-authors"><strong>Fang, L.</strong>, Lu, H., Chen, Y., Zhong, W., Ma, P.</p><p class="pc-gist">Distillation in reverse: a small, cheap student fit on a subsample chooses the tuning parameters of the large teacher through statistical scaling laws, cutting computation while keeping theoretical guarantees.</p><p class="pub-links pc-links"><a href="https://www.jmlr.org/papers/volume27/23-0359/23-0359.pdf">PDF</a><a href="https://github.com/LuyangFang/KCas">Code</a><button type="button" class="pc-cite" aria-expanded="false" aria-controls="bib-knowledge-cascade">Cite</button></p><pre class="pc-bib" id="bib-knowledge-cascade" hidden>@article{fang2026knowledgecascade,
  title   = {Knowledge Cascade: Reverse Knowledge Distillation on Nonparametric Multivariate Functional Estimation},
  author  = {Fang, Luyang and Lu, Haoran and Chen, Yongkai and Zhong, Wenxuan and Ma, Ping},
  journal = {Journal of Machine Learning Research},
  volume  = {27},
  number  = {54},
  pages   = {1--38},
  year    = {2026},
  url     = {https://www.jmlr.org/papers/v27/23-0359.html}
}</pre></div></article>
<article class="paper-card pc-blue" id="paper-statistical-kd-review"><button type="button" class="pc-fig" aria-label="Enlarge the figure" data-caption="Figure 1 of the review: classical knowledge distillation, and the Bayesian view of it."><img src="{{ '/images/papers/statistical-kd-review.jpg' | relative_url }}" alt="Figure 1 of the review: classical knowledge distillation, and the Bayesian view of it." loading="lazy" decoding="async"></button><div class="pc-body"><p class="pc-venue">Annual Review of Statistics and Its Application · 2026</p><h3 class="pc-title"><a href="https://doi.org/10.1146/annurev-statistics-043025-102547">A Statistical Perspective on Knowledge Distillation: Foundations, Classical Methods, and Large Language Model Extensions</a></h3><p class="pc-authors"><strong>Fang, L.</strong>, Lu, H., Cai, J., Wang, T., Cheng, H., Zhong, W., Ma, P.</p><p class="pc-gist">Reads knowledge distillation as Bayesian inference, with the teacher’s predictions as a prior for the student, and uses that lens to connect classical methods to the distillation of large language models.</p><p class="pub-links pc-links"><a href="https://www.annualreviews.org/deliver/fulltext/10.1146/annurev-statistics-043025-102547/annurev-statistics-043025-102547.pdf?itemId=%2Fcontent%2Fjournals%2F10.1146%2Fannurev-statistics-043025-102547&amp;mimeType=pdf&amp;containerItemId=content/journals/statistics">PDF</a><button type="button" class="pc-cite" aria-expanded="false" aria-controls="bib-statistical-kd-review">Cite</button></p><pre class="pc-bib" id="bib-statistical-kd-review" hidden>@article{fang2027statistical,
  title   = {A Statistical Perspective on Knowledge Distillation: Foundations, Classical Methods, and Large Language Model Extensions},
  author  = {Fang, Luyang and Lu, Haoran and Cai, Jiazhang and Wang, Tao and Cheng, Huimin and Zhong, Wenxuan and Ma, Ping},
  journal = {Annual Review of Statistics and Its Application},
  volume  = {14},
  year    = {2027},
  doi     = {10.1146/annurev-statistics-043025-102547},
  note    = {Review in Advance, first posted online September 2026}
}</pre></div></article>
<article class="paper-card pc-plum" id="paper-gene-panel"><div class="pc-fig pc-fig-type" aria-hidden="true"><b>ReconST</b><span>gene panel design for spatial transcriptomics</span></div><div class="pc-body"><p class="pc-venue">Nucleic Acids Research · 2026</p><h3 class="pc-title"><a href="https://doi.org/10.1093/nar/gkag621">Optimal Gene Panel Selection for Targeted Spatial Transcriptomics Experiments</a></h3><p class="pc-authors">Lu, H., <strong>Fang, L.</strong>, Zeng, O., Zhong, W., Yuan, G.-C., Ma, P.</p><p class="pc-gist">ReconST chooses the few hundred genes a targeted spatial transcriptomics experiment should measure, using a gated autoencoder on single-cell data, so that the panel reconstructs expression and preserves spatial patterns.</p><p class="pub-links pc-links"><a href="https://academic.oup.com/nar/article-pdf/54/11/gkag621/68538875/gkag621.pdf">PDF</a><a href="https://github.com/haoranlustat/ReconST">Code</a><button type="button" class="pc-cite" aria-expanded="false" aria-controls="bib-gene-panel">Cite</button></p><pre class="pc-bib" id="bib-gene-panel" hidden>@article{lu2026optimal,
  title   = {Optimal Gene Panel Selection for Targeted Spatial Transcriptomics Experiments},
  author  = {Lu, Haoran and Fang, Luyang and Zeng, Orlando and Zhong, Wenxuan and Yuan, Guo-Cheng and Ma, Ping},
  journal = {Nucleic Acids Research},
  volume  = {54},
  number  = {11},
  pages   = {gkag621},
  year    = {2026},
  doi     = {10.1093/nar/gkag621}
}</pre></div></article>
<article class="paper-card pc-teal" id="paper-unimoe-scoring"><button type="button" class="pc-fig" aria-label="Enlarge the figure" data-caption="Figure 1 of the paper: teacher models distil into one student with a shared backbone, a mixture of experts and light task heads."><img src="{{ '/images/papers/unimoe-scoring.jpg' | relative_url }}" alt="Figure 1 of the paper: teacher models distil into one student with a shared backbone, a mixture of experts and light task heads." loading="lazy" decoding="async"></button><div class="pc-body"><p class="pc-venue">AAAI 2026 (EAAI)</p><h3 class="pc-title"><a href="https://doi.org/10.1609/aaai.v40i48.42115">Generalizable and Efficient Automated Scoring with a Knowledge-Distilled Multi-Task Mixture-of-Experts</a></h3><p class="pc-authors"><strong>Fang, L.</strong>, Wang, T., Ma, P., Zhai, X.</p><p class="pc-gist">One compact mixture-of-experts student, distilled from several large task-specific teachers, scores many science questions at once, with performance comparable to per-task models and about 6× less storage.</p><p class="pub-links pc-links"><a href="https://ojs.aaai.org/index.php/AAAI/article/download/42115/46076">PDF</a><a href="https://github.com/LuyangFang/UniMoE">Code</a><a href="https://underline.io/lecture/139130-generalizable-and-efficient-automated-scoring-with-a-knowledge-distilled-multi-task-mixture-of-experts">Video</a><button type="button" class="pc-cite" aria-expanded="false" aria-controls="bib-unimoe-scoring">Cite</button></p><pre class="pc-bib" id="bib-unimoe-scoring" hidden>@inproceedings{fang2026generalizable,
  title     = {Generalizable and Efficient Automated Scoring with a Knowledge-Distilled Multi-Task Mixture-of-Experts},
  author    = {Fang, Luyang and Wang, Tao and Ma, Ping and Zhai, Xiaoming},
  booktitle = {Proceedings of the AAAI Conference on Artificial Intelligence},
  volume    = {40},
  number    = {48},
  pages     = {40831--40839},
  year      = {2026},
  doi       = {10.1609/aaai.v40i48.42115}
}</pre></div></article>
<article class="paper-card pc-teal" id="paper-eye-tracking-dak"><button type="button" class="pc-fig" aria-label="Enlarge the figure" data-caption="Figure 5 of the paper: how often learners’ gaze moved from one part of a test item to another, by how long they lingered."><img src="{{ '/images/papers/eye-tracking-dak.jpg' | relative_url }}" alt="Figure 5 of the paper: how often learners’ gaze moved from one part of a test item to another, by how long they lingered." loading="lazy" decoding="async"></button><div class="pc-body"><p class="pc-venue">Psychometrika · 2026</p><h3 class="pc-title"><a href="https://doi.org/10.1017/psy.2026.10096">Analyzing Complex Educational Data: A Data Analytic Framework for Integrating Structured and Unstructured Eye-Tracking Data</a></h3><p class="pc-authors"><strong>Fang, L.</strong>, Wang, S., Chen, Y., Zhang, S., Liu, Z., Zhong, W.</p><p class="pc-gist">Turns raw eye-tracking sequences from a learning program into features with a time-aware LSTM autoencoder, then links them to test performance and learning with clustering and mixed-effects models.</p><p class="pub-links pc-links"><a href="https://www.cambridge.org/core/services/aop-cambridge-core/content/view/6FD6A269F33F5F62FEAFBDEA4C6CB325/S0033312326100969a.pdf/div-class-title-analyzing-complex-educational-data-a-data-analytic-framework-for-integrating-structured-and-unstructured-eye-tracking-data-div.pdf">PDF</a><button type="button" class="pc-cite" aria-expanded="false" aria-controls="bib-eye-tracking-dak">Cite</button></p><pre class="pc-bib" id="bib-eye-tracking-dak" hidden>@article{fang2026analyzing,
  title   = {Analyzing Complex Educational Data: A Data Analytic Framework for Integrating Structured and Unstructured Eye-Tracking Data},
  author  = {Fang, Luyang and Wang, Shiyu and Chen, Yinghan and Zhang, Susu and Liu, Zichu and Zhong, Wenxuan},
  journal = {Psychometrika},
  volume  = {91},
  number  = {3},
  pages   = {839--867},
  year    = {2026},
  doi     = {10.1017/psy.2026.10096}
}</pre></div></article>
<article class="paper-card pc-blue" id="paper-kd-dd-llm-survey"><button type="button" class="pc-fig" aria-label="Enlarge the figure" data-caption="Figure 2 of the survey: knowledge flows from a teacher LLM trained on a large database to a smaller student LLM."><img src="{{ '/images/papers/kd-dd-llm-survey.jpg' | relative_url }}" alt="Figure 2 of the survey: knowledge flows from a teacher LLM trained on a large database to a smaller student LLM." loading="lazy" decoding="async"></button><div class="pc-body"><p class="pc-venue">Artificial Intelligence Review · 2026</p><h3 class="pc-title"><a href="https://doi.org/10.1007/s10462-025-11423-3">Knowledge Distillation and Dataset Distillation of Large Language Models: Emerging Trends, Challenges, and Future Directions</a></h3><p class="pc-authors"><strong>Fang, L.</strong>, Yu, X., Cai, J., et al.</p><p class="pc-gist">A survey of the two ways to shrink large language models, distilling the model and distilling the data, and of how combining them keeps reasoning ability at a fraction of the cost.</p><p class="pub-links pc-links"><a href="https://link.springer.com/content/pdf/10.1007/s10462-025-11423-3.pdf">PDF</a><button type="button" class="pc-cite" aria-expanded="false" aria-controls="bib-kd-dd-llm-survey">Cite</button></p><pre class="pc-bib" id="bib-kd-dd-llm-survey" hidden>@article{fang2026kdddsurvey,
  title   = {Knowledge Distillation and Dataset Distillation of Large Language Models: Emerging Trends, Challenges, and Future Directions},
  author  = {Fang, Luyang and Yu, Xiaowei and Cai, Jiazhang and Chen, Yongkai and Wu, Shushan and Liu, Zhengliang and Yang, Zhenyuan and Lu, Haoran and Gong, Xilin and Liu, Yufang and Ma, Terry and Ruan, Wei and Abbasi, Ali and Zhang, Jing and Wang, Tao and Latif, Ehsan and Liu, Wei and Zhang, Wei and Kolouri, Soheil and Zhai, Xiaoming and Zhu, Dajiang and Zhong, Wenxuan and Liu, Tianming and Ma, Ping},
  journal = {Artificial Intelligence Review},
  volume  = {59},
  number  = {1},
  pages   = {17},
  year    = {2026},
  doi     = {10.1007/s10462-025-11423-3}
}</pre></div></article>
<article class="paper-card pc-blue" id="paper-bayesian-kd"><button type="button" class="pc-fig" aria-label="Enlarge the figure" data-caption="Figure 2 of the paper: on a toy checkerboard, the class probability (left) and the student’s uncertainty, which peaks at the boundary (right)."><img src="{{ '/images/papers/bayesian-kd.jpg' | relative_url }}" alt="Figure 2 of the paper: on a toy checkerboard, the class probability (left) and the student’s uncertainty, which peaks at the boundary (right)." loading="lazy" decoding="async"></button><div class="pc-body"><p class="pc-venue">ICML · 2024</p><h3 class="pc-title"><a href="https://proceedings.mlr.press/v235/fang24a.html">Bayesian Knowledge Distillation: A Bayesian Perspective of Distillation with Uncertainty Quantification</a></h3><p class="pc-authors"><strong>Fang, L.</strong>, Chen, Y., Zhong, W., Ma, P.</p><p class="pc-gist">Shows that knowledge distillation is Bayesian inference in disguise: the teacher defines a prior on the student, the distillation loss gives the posterior mode, and Langevin sampling then quantifies the student’s uncertainty.</p><p class="pub-links pc-links"><a href="https://raw.githubusercontent.com/mlresearch/v235/main/assets/fang24a/fang24a.pdf">PDF</a><a href="https://github.com/LuyangFang/Bayesian-Knowledge-Distillation">Code</a><a href="https://icml.cc/virtual/2024/poster/33237">Poster</a><button type="button" class="pc-cite" aria-expanded="false" aria-controls="bib-bayesian-kd">Cite</button></p><pre class="pc-bib" id="bib-bayesian-kd" hidden>@inproceedings{fang2024bayesian,
  title     = {Bayesian Knowledge Distillation: A Bayesian Perspective of Distillation with Uncertainty Quantification},
  author    = {Fang, Luyang and Chen, Yongkai and Zhong, Wenxuan and Ma, Ping},
  booktitle = {Proceedings of the 41st International Conference on Machine Learning},
  series    = {Proceedings of Machine Learning Research},
  volume    = {235},
  pages     = {12935--12956},
  year      = {2024},
  publisher = {PMLR}
}</pre></div></article>
</div>

<script src="{{ '/assets/js/paper-cards.js' | relative_url }}" defer></script>

<h2 style="display: block; margin: 2.5rem 0 1.1rem; padding: 0.7rem 1.0rem; border-left: 5px solid #278a86; border-radius: 10px; background: linear-gradient(110deg, #ebf7f5 0%, #f8fcfb 100%); box-shadow: 0 3px 12px rgba(21, 76, 74, 0.12); color: #1b4845; font-size: 1.30rem; line-height: 1.35; font-weight: 700;">All Publications &amp; Preprints</h2>

### 2026

- **Fang, L.**, Lu, H., Chen, Y., Zhong, W., Ma, P. (2026). [Knowledge Cascade: Reverse Knowledge Distillation on Nonparametric Multivariate Functional Estimation](https://www.jmlr.org/papers/v27/23-0359.html). *Journal of Machine Learning Research*, **27**(54), 1–38. <span class="pub-links"><a href="https://www.jmlr.org/papers/volume27/23-0359/23-0359.pdf">PDF</a><a href="https://github.com/LuyangFang/KCas">Code</a></span>

- **Fang, L.**, Lu, H., Cai, J., Wang, T., Cheng, H., Zhong, W., Ma, P. (2026). [A Statistical Perspective on Knowledge Distillation: Foundations, Classical Methods, and Large Language Model Extensions](https://doi.org/10.1146/annurev-statistics-043025-102547). *Annual Review of Statistics and Its Application*, **14**, in press. <span class="pub-links"><a href="https://www.annualreviews.org/deliver/fulltext/10.1146/annurev-statistics-043025-102547/annurev-statistics-043025-102547.pdf?itemId=%2Fcontent%2Fjournals%2F10.1146%2Fannurev-statistics-043025-102547&amp;mimeType=pdf&amp;containerItemId=content/journals/statistics">PDF</a></span>

- **Fang, L.**, Wang, T., Ma, P., Zhai, X. (2026). [Generalizable and Efficient Automated Scoring with a Knowledge-Distilled Multi-Task Mixture-of-Experts](https://doi.org/10.1609/aaai.v40i48.42115). *Proceedings of the AAAI Conference on Artificial Intelligence (EAAI 2026)*, **40**(48), 40831–40839. <span class="pub-links"><a href="https://ojs.aaai.org/index.php/AAAI/article/download/42115/46076">PDF</a><a href="https://github.com/LuyangFang/UniMoE">Code</a><a href="https://underline.io/lecture/139130-generalizable-and-efficient-automated-scoring-with-a-knowledge-distilled-multi-task-mixture-of-experts">Video</a></span>

- **Fang, L.**, Wang, S., Chen, Y., Zhang, S., Liu, Z., Zhong, W. (2026). [Analyzing Complex Educational Data: A Data Analytic Framework for Integrating Structured and Unstructured Eye-Tracking Data](https://doi.org/10.1017/psy.2026.10096). *Psychometrika*, **91**(3), 839–867. <span class="pub-links"><a href="https://www.cambridge.org/core/services/aop-cambridge-core/content/view/6FD6A269F33F5F62FEAFBDEA4C6CB325/S0033312326100969a.pdf/div-class-title-analyzing-complex-educational-data-a-data-analytic-framework-for-integrating-structured-and-unstructured-eye-tracking-data-div.pdf">PDF</a></span>

- **Fang, L.**, Zhang, Y., Park, J., Wang, Z., Ma, P., Zhai, X. (2026). [Confidence-Aware Automated Assessment of Student-Drawn Scientific Models](https://doi.org/10.1007/978-3-032-29760-0_38). *International Conference on Artificial Intelligence in Education (AIED 2026)*, Lecture Notes in Computer Science, **16583**, 342–350. <span class="pub-links"><a href="https://link.springer.com/content/pdf/10.1007/978-3-032-29760-0_38.pdf">PDF</a><a href="https://github.com/LuyangFang/CA-Drawing">Supplement</a></span>

- **Fang, L.**, Yu, X., Cai, J., Chen, Y., Wu, S., Liu, Z., Yang, Z., Lu, H., Gong, X., Liu, Y., Ma, T., Ruan, W., Abbasi, A., Zhang, J., Wang, T., Latif, E., Liu, W., Zhang, W., Kolouri, S., Zhai, X., Zhu, D., Zhong, W., Liu, T., Ma, P. (2026). [Knowledge Distillation and Dataset Distillation of Large Language Models: Emerging Trends, Challenges, and Future Directions](https://doi.org/10.1007/s10462-025-11423-3). *Artificial Intelligence Review*, **59**, Article 17. <span class="pub-links"><a href="https://link.springer.com/content/pdf/10.1007/s10462-025-11423-3.pdf">PDF</a></span>

- Lu, H., **Fang, L.**, Zhong, W., Ma, P. (2026). [NeuroMAS: Multi-Agent Systems as Neural Networks with Joint Reinforcement Learning](https://proceedings.mlr.press/v335/lu26b.html). *Proceedings of the First Conference on Statistics and Trustworthy AI for Cross-Domain Acceleration (STAI-X 2026)*, PMLR **335**, 611–623. <span class="pub-award">Paper Honorable Mention</span> <span class="pub-links"><a href="https://raw.githubusercontent.com/mlresearch/v335/main/assets/lu26b/lu26b.pdf">PDF</a><a href="https://github.com/haoranlustat/NeuroMAS">Code</a></span>

- Lu, H., **Fang, L.**, Zeng, O., Zhong, W., Yuan, G.-C., Ma, P. (2026). [Optimal Gene Panel Selection for Targeted Spatial Transcriptomics Experiments](https://doi.org/10.1093/nar/gkag621). *Nucleic Acids Research*, **54**(11), gkag621. <span class="pub-links"><a href="https://academic.oup.com/nar/article-pdf/54/11/gkag621/68538875/gkag621.pdf">PDF</a><a href="https://github.com/haoranlustat/ReconST">Code</a></span>

- Cai, J., Chen, Y., **Fang, L.**, Liu, X., Zhong, W., Yuan, G.-C., Ma, P. (2026). [SpaDiff Denoises Sequence-Based Spatial Transcriptomics via Diffusion Process](https://doi.org/10.1016/j.crmeth.2026.101530). *Cell Reports Methods*, **6**(9), 101530. <span class="pub-links"><a href="https://www.cell.com/cell-reports-methods/pdf/S2667-2375(26)00231-6.pdf">PDF</a><a href="https://github.com/JiazhangCai/SpaDiff">Code</a></span>

- Wang, S., Wu, S., Chen, Y., **Fang, L.**, Xiao, L., Li, F. (2026). [Exploring Latent Constructs through Multimodal Data Analysis](https://doi.org/10.1111/jedm.12412). *Journal of Educational Measurement*, **63**(1), e12412. <span class="pub-links"><a href="https://onlinelibrary.wiley.com/doi/pdfdirect/10.1111/jedm.12412">PDF</a></span>

- Ruan, W., Lyu, Y., Zhang, J., …, **Fang, L.**, …, Liu, T. (2026). [Large Language Models for Bioinformatics](https://doi.org/10.1002/qub2.70014). *Quantitative Biology*, **14**(1), e70014. <span class="pub-links"><a href="https://onlinelibrary.wiley.com/doi/pdfdirect/10.1002/qub2.70014">PDF</a></span>

#### Preprints

- **Fang, L.**, Chen, Y., Cai, J., Ma, P., Zhong, W. (2026). [Multi-Teacher Knowledge Distillation via Teacher-Informed Mixture Priors](https://arxiv.org/abs/2605.27967). *arXiv preprint*, arXiv:2605.27967. <span class="pub-links"><a href="https://arxiv.org/pdf/2605.27967">PDF</a></span>

- Cai, J., Wang, T., Zhang, R., Li, S., Ma, T., **Fang, L.**, et al. (2026). [Complex Problem Solving in Large Language Models: A Statistical Control Survey and Diagnostic Framework](https://arxiv.org/abs/2609.20973). *arXiv preprint*, arXiv:2609.20973. <span class="pub-links"><a href="https://arxiv.org/pdf/2609.20973">PDF</a></span>

### 2025

- **Fang, L.**, Meng, C., Zhao, L., Wang, T., Liu, T., Zhong, W., Ma, P. (2025). [SPOT: An Active Learning Algorithm for Efficient Deep Neural Network Training](https://doi.org/10.26599/BDMA.2025.9020011). *Big Data Mining and Analytics*, **8**(5), 1060–1074. <span class="pub-links"><a href="https://ieeexplore.ieee.org/stamp/stamp.jsp?tp=&amp;arnumber=11080213">PDF</a><a href="https://github.com/LuyangFang/SPOT">Code</a></span>

- **Fang, L.**, Latif, E., Lu, H., Zhou, Y., Ma, P., Zhai, X. (2025). [Efficient Multi-Task Inferencing: Model Merging with Gromov–Wasserstein Feature Alignment](https://doi.org/10.1007/978-3-031-99267-4_24). *International Conference on Artificial Intelligence in Education (AIED 2025)*, Communications in Computer and Information Science, **2592**, 192–200. <span class="pub-award">Best Poster Award Nominee</span> <span class="pub-links"><a href="https://link.springer.com/content/pdf/10.1007/978-3-031-99267-4_24.pdf">PDF</a></span>

- **Fang, L.**, Lee, G., Zhai, X. (2025). [Using GPT-4 to Augment Imbalanced Data for Automatic Scoring](https://doi.org/10.1111/jedm.70020). *Journal of Educational Measurement*, **62**(4), 959–995. <span class="pub-links"><a href="https://onlinelibrary.wiley.com/doi/pdfdirect/10.1111/jedm.70020">PDF</a></span>

- Wang, B., Cai, J., **Fang, L.**, Tsujikawa, M., Ma, P., Leung, Y. F. (2025). [Tensor Analysis of Animal Behavior by Matricization and Feature Selection](https://doi.org/10.1016/j.compbiomed.2025.110959). *Computers in Biology and Medicine*, **197** (Part B), 110959. <span class="pub-links"><a href="https://www.sciencedirect.com/science/article/pii/S0010482525013113">PDF</a><a href="https://github.com/wang4537/VMR-Feature-Selection">Code</a></span>

- Cheng, H., Yu, X., Wu, S., **Fang, L.**, Cao, C., Zhang, J., Liu, T., Zhu, D., Zhong, W., Ma, P. (2025). [DCMM-Transformer: Degree-Corrected Mixed-Membership Attention for Medical Imaging](https://doi.org/10.1609/aaai.v40i5.37317). *Proceedings of the AAAI Conference on Artificial Intelligence (AAAI 2026)*, **40**(5), 3228–3236. <span class="pub-links"><a href="https://ojs.aaai.org/index.php/AAAI/article/download/37317/41279">PDF</a></span>

#### Preprints

- Lu, H., **Fang, L.**, Zhang, R., …, Ma, P. (2025). [Alignment and Safety in Large Language Models: Safety Mechanisms, Training Paradigms, and Emerging Challenges](https://arxiv.org/abs/2507.19672). *arXiv preprint*, arXiv:2507.19672. <span class="pub-links"><a href="https://arxiv.org/pdf/2507.19672">PDF</a></span>

### 2024

- **Fang, L.**, Chen, Y., Zhong, W., Ma, P. (2024). [Bayesian Knowledge Distillation: A Bayesian Perspective of Distillation with Uncertainty Quantification](https://proceedings.mlr.press/v235/fang24a.html). *Proceedings of the 41st International Conference on Machine Learning (ICML 2024)*, PMLR **235**, 12935–12956. <span class="pub-links"><a href="https://raw.githubusercontent.com/mlresearch/v235/main/assets/fang24a/fang24a.pdf">PDF</a><a href="https://github.com/LuyangFang/Bayesian-Knowledge-Distillation">Code</a><a href="https://icml.cc/virtual/2024/poster/33237">Poster</a></span>

- Latif, E., **Fang, L.**, Ma, P., Zhai, X. (2024). [Knowledge Distillation of LLMs for Automatic Scoring of Science Assessments](https://doi.org/10.1007/978-3-031-64312-5_20). *International Conference on Artificial Intelligence in Education (AIED 2024)*, Communications in Computer and Information Science, **2151**, 166–174. <span class="pub-links"><a href="https://link.springer.com/content/pdf/10.1007/978-3-031-64312-5_20.pdf">PDF</a></span>

- Wang, Z., **Fang, L.**\*, Cai, J., Ma, P., Zhong, W. (2024). [MultiCOP: An Association Analysis of Microbiome-Metabolome Relationships](https://doi.org/10.1007/s12561-024-09450-9). *Statistics in Biosciences*, **18**(3), 706–726. (\* Co-first author.) <span class="pub-links"><a href="https://link.springer.com/content/pdf/10.1007/s12561-024-09450-9.pdf">PDF</a><a href="https://github.com/LuyangFang/MultiCOP">Code</a></span>

#### Preprints

- Latif, E., Zhou, Y., Guo, S., …, **Fang, L.**, …, Zhai, X. (2024). [A Systematic Assessment of OpenAI o1-Preview for Higher Order Thinking in Education](https://arxiv.org/abs/2410.21287). *arXiv preprint*, arXiv:2410.21287. <span class="pub-links"><a href="https://arxiv.org/pdf/2410.21287">PDF</a></span>

### 2023

- Wu, S., **Fang, L.**, Zhang, J., Sriram, T. N., Coshatt, S. J., Zahiri, F., Mantooth, A., Ye, J., Zhong, W., Ma, P., Song, W. (2023). [Unsupervised Anomaly Detection and Diagnosis in Power Electronic Networks: Informative Leverage and Multivariate Functional Clustering Approaches](https://doi.org/10.1109/TSG.2023.3325276). *IEEE Transactions on Smart Grid*, **15**(2), 2214–2225. <span class="pub-links"><a href="https://ieeexplore.ieee.org/stamp/stamp.jsp?tp=&amp;arnumber=10292588">PDF</a></span>
