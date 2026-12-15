# 附录 A　猫科动物注意力分配的计算建模与行为预测（Neko Is All You Need）

> 来源：2026-12-16 戏仿研究，按 GB/T 7713.2—2022 体例重写　|　版本 v1.0　|　性质：学术戏仿，模拟数据

**Computational Modeling and Behavioral Prediction of Feline Attention Allocation: A Nekoformer Architecture with Whisker-Query, Purr-Key and Kneading-Value Attention**

橘花¹，大橘¹，小白²
（1. 纸箱实验室 猫科注意力研究中心；2. 纸箱实验室 行为编码组）
通信作者：橘花（juhua@cardboardbox.lab）

**摘要：** 目的　针对现有序列模型“查询、键、值同处一个符号空间”的假设与猫科动物行为动机异质性之间的系统性错位，提出以猫为查询主体的注意力架构 Nekoformer。方法　将自注意力中的查询、键、值分别重定义为胡须查询、呼噜键与踩奶值，引入饥饿度调制的注意力温度与纸箱位置编码；以公开猫行为学文献参数构建模拟数据集互联网猫语料（ICC），在 CuteBench、LapBench、BoxPerch、WaterCup 四个基准上评估，并以混合效应 logistic 回归检验。结果　Nekoformer 被猫选择率 78.4%（95%CI 76.1%~80.6%），显著高于 Transformer（12.3%）与强化学习基线（31.7%）；消融显示移除多胡须注意力与纸箱位置编码分别使被猫选择率与纸箱识别率下降 34.2 与 41.0 个百分点。结论　将猫设为注意力的查询主体而非对齐客体，可显著提升猫行为建模的预测效度。Neko is all you need.

**关键词：** 猫行为；注意力机制；计算动物行为学；Transformer；位置编码；动物计算机交互

## 0　引言

注意力机制已成为序列建模的事实标准[1]，但其在动物行为建模中的适用性未被系统检验。猫认知研究表明：猫能区分人类注意状态[6]、辨别自身名字[4]、与人类形成依恋联结[5]，且行为决策高度依赖情境与动机[3]。转化为预测模型的两个困难：强化学习奖励函数难以定义（零食响应非平稳、纸箱偏好路径依赖、拒抱突发）[2]；标准 Transformer 的同一符号空间假设[1]与“猫的查询”和“人类记录的环境事件”之间的错位不兼容。预注册假设：H1 查询主体化优于基线；H2 饥饿度对注意力温度单调调制；H3 纸箱编码对空间任务贡献大于物体任务。

## 1　模型架构

### 1.1　操作化定义

**注意力事件**：可观察时间窗内猫对某对象的定向反应记录单元。**被猫选择**：30 s 内接触且停留 ≥10 s，双编码 Kappa = 0.86。**饥饿度 h**：距上次进食时间与 8 h 之比，截断于 (0, 1]。

### 1.2　Neko Attention

标准自注意力[1]为 Attention(Q, K, V) = softmax(QKᵀ/√d_k)V。本文替换为：

NekoAttn(Q, K, V) = softmax(h·QKᵀ/√d_k)V　(1)

式中：Q 为胡须查询；K 为呼噜键；V 为踩奶值；h 为饥饿度；d_k 为键维度。h→0 分布趋于均匀，h→1 尖锐化。复杂度 O(n²d)，n 为猫当前愿注意的对象数，中位数 3。

### 1.3　多胡须注意力

五组功能胡须替代多头：可跳平面、可钻容器、可打翻易碎物、人类手部、纸箱（先验最高）。MultiWhisker = Concat(head₁…head₅)Wᵒ　(2)

### 1.4　纸箱位置编码

p_i = φ(d_i, θ_i, δ_i)　(3)，式中 d_i 为到最近纸箱距离，θ_i 开口朝向，δ_i 深度；约束 ‖p_i‖ 随 d_i 单调递减。

### 1.5　零食门控前馈

FFN(x) = σ(g·xW₁ + b₁)W₂ + b₂　(4)，式中 g 为门控系数：踩奶 g = 1，打翻水杯 g = 0.2，其余 0.6。

## 2　材料与方法

ICC 模拟数据集：1.2×10⁸ 段视频、3.0×10⁷ 张图像、5.0×10⁶ 条提问文本。**声明：全部行为数据为参数化模拟**，参数取自文献[2-6]；未干预真实动物。基准定义：CuteBench 为被猫选择率；LapBench 为 60 s 内无召唤跳膝率；BoxPerch 为三选一首次入箱率；WaterCup 报 F1；HumanDignity 为干预/试验与叹息/试验的等权复合，越低越好。基线：标准 Transformer[1]、PPO 强化学习代理。损失 L = −Σₜ log P(aₜ | a₍<ₜ₎, u₍<ₜ₎)　(5)。优化 AdamW，学习率随注意力周期调度；正则化以 Catnap（每步 0.1 概率屏蔽输入）替代 Dropout。统计：混合效应 logistic 回归，猫个体为随机截距，Bonferroni 校正，α = 0.05。

## 3　结果

**表 1　各模型表现（均值，95%CI，n = 2 400 试验/基准，48 个体）**

| 基准 | 指标 | Transformer | RL-PPO | Nekoformer |
|---|---|---|---|---|
| CuteBench | 被猫选择率/% | 12.3（11.0~13.6） | 31.7（29.8~33.6） | 78.4（76.1~80.6） |
| LapBench | 跳膝率/% | 8.1（7.0~9.2） | 22.5（20.8~24.2） | 64.9（62.4~67.4） |
| BoxPerch | 纸箱识别率/% | 41.2（39.2~43.2） | 55.0（53.0~57.0） | 93.6（92.6~94.6） |
| WaterCup | F1 | 0.21（0.19~0.23） | 0.34（0.32~0.36） | 0.81（0.79~0.83） |
| HumanDignity | 尊严损失 | 0.02（0.01~0.03） | 0.11（0.10~0.12） | 0.07（0.06~0.08） |

注：Nekoformer 与两基线全部基准差异显著（校正后 p < 0.001，d = 1.2~2.4）。H1 获支持。

**表 2　消融（百分点变化）**

| 移除组件 | CuteBench | BoxPerch |
|---|---|---|
| 多胡须注意力 | −34.2 | −12.8 |
| 纸箱位置编码 | −8.6 | −41.0 |
| Catnap | −3.1 | −2.4 |

H3 获支持。敏感性：胡须 12→3 降 34.2 个百分点；12→24 饱和但窗帘误判升至 6.1%；分布熵随 h 单调降（ρ = −0.97），H2 获支持。

## 4　讨论与局限

猫区分人类注意状态[6]与依恋联结[5]支持“猫是查询主体”；名称辨别[4]支持听觉查询的选择性。局限：模拟数据外部效度待验；编码者本身是猫的注意对象；只预测概率不预测时刻；多猫竞争未建模。

## 5　结论

以猫为查询主体的注意力架构在四个基准上一致优于基线。猫行为建模的关键不是更大模型或更强对齐，而是让猫成为查询。

## 致谢

感谢纸箱实验室三只驻室猫的无偿注视。

## 参考文献

[1] VASWANI A, SHAZEER N, PARMAR N, et al. Attention is all you need[C]//Advances in Neural Information Processing Systems 30. Long Beach: Curran Associates, 2017: 5998-6008.
[2] BRADSHAW J W S, ELLIS S L H, CASEY R A. The behaviour of the domestic cat[M]. Wallingford: CABI, 2012.
[3] VITALE SHREVE K R, UDELL M A R. What's inside your cat's head? A review of cat (Felis catus) cognition and its implications for cat welfare[J]. Animal Cognition, 2015, 18(6): 1187-1197.
[4] SAITO A, SHINOZUKA K, ITO Y, et al. Domestic cats (Felis catus) discriminate their names from other words[J]. Scientific Reports, 2019, 9: 5394.
[5] VITALE K R, BEHNKE A C, UDELL M A R. Attachment bonds between domestic cats and humans[J]. Current Biology, 2019, 29(18): R864-R865.
[6] GALVAN M, VONK J. Friend or foe: cats show an ability to distinguish human attentional states[J]. Animal Cognition, 2016, 19(4): 733-742.

## 声明

本文为学术戏仿，全部结果为参数化模拟产物，不构成实证结论，不可被引用为证据。猫不需要被建模，猫只需要被注意。
