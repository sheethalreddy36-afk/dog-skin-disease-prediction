import matplotlib.pyplot as plt
import numpy as np

# Data from the confusion matrix table
categories = ['Healthy', 'Ringworm', 'Mange', 'Hotspots', 'Pyoderma']
accuracy = [94.0, 89.2, 92.5, 87.1, 86.4]
precision = [0.95, 0.88, 0.93, 0.85, 0.84]
recall = [0.93, 0.90, 0.91, 0.88, 0.85]
f1_score = [0.94, 0.89, 0.92, 0.86, 0.84]

# Weighted averages
avg_accuracy = 91.8
avg_precision = 0.91
avg_recall = 0.89
avg_f1 = 0.90

# Color palette
colors = ['#4CAF50', '#FF9800', '#2196F3', '#E91E63', '#9C27B0']
bar_colors = ['#66BB6A', '#FFA726', '#42A5F5', '#EC407A', '#AB47BC']

plt.style.use('seaborn-v0_8-whitegrid')
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.size'] = 11

# ============================================================
# GRAPH 1: Grouped Bar Chart - All Metrics per Disease
# ============================================================
fig, ax = plt.subplots(figsize=(12, 7))
x = np.arange(len(categories))
width = 0.2

bars1 = ax.bar(x - 1.5*width, accuracy, width, label='Accuracy (%)', color='#42A5F5', edgecolor='white', linewidth=0.8)
bars2 = ax.bar(x - 0.5*width, [p*100 for p in precision], width, label='Precision (%)', color='#66BB6A', edgecolor='white', linewidth=0.8)
bars3 = ax.bar(x + 0.5*width, [r*100 for r in recall], width, label='Recall (%)', color='#FFA726', edgecolor='white', linewidth=0.8)
bars4 = ax.bar(x + 1.5*width, [f*100 for f in f1_score], width, label='F1-Score (%)', color='#EC407A', edgecolor='white', linewidth=0.8)

# Add value labels on bars
for bars in [bars1, bars2, bars3, bars4]:
    for bar in bars:
        height = bar.get_height()
        ax.annotate(f'{height:.1f}',
                    xy=(bar.get_x() + bar.get_width() / 2, height),
                    xytext=(0, 4), textcoords="offset points",
                    ha='center', va='bottom', fontsize=8, fontweight='bold')

ax.set_xlabel('Disease Category', fontsize=13, fontweight='bold', labelpad=10)
ax.set_ylabel('Score (%)', fontsize=13, fontweight='bold', labelpad=10)
ax.set_title('DermoDog AI — Per-Disease Performance Metrics', fontsize=16, fontweight='bold', pad=15)
ax.set_xticks(x)
ax.set_xticklabels(categories, fontsize=11, fontweight='bold')
ax.set_ylim(75, 100)
ax.legend(loc='lower right', fontsize=10, framealpha=0.9)
ax.grid(axis='y', alpha=0.3)

plt.tight_layout()
plt.savefig('graph1_per_disease_metrics.png', dpi=200, bbox_inches='tight')
plt.close()
print("Graph 1 saved: graph1_per_disease_metrics.png")


# ============================================================
# GRAPH 2: Accuracy Comparison Bar Chart
# ============================================================
fig, ax = plt.subplots(figsize=(10, 6))
bars = ax.bar(categories, accuracy, color=colors, edgecolor='white', linewidth=1.2, width=0.6)

for bar, val in zip(bars, accuracy):
    ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.3,
            f'{val}%', ha='center', va='bottom', fontsize=12, fontweight='bold')

# Add weighted average line
ax.axhline(y=avg_accuracy, color='#F44336', linestyle='--', linewidth=2, label=f'Weighted Avg: {avg_accuracy}%')

ax.set_xlabel('Disease Category', fontsize=13, fontweight='bold', labelpad=10)
ax.set_ylabel('Accuracy (%)', fontsize=13, fontweight='bold', labelpad=10)
ax.set_title('DermoDog AI — Accuracy per Disease Category', fontsize=16, fontweight='bold', pad=15)
ax.set_ylim(80, 98)
ax.legend(fontsize=11, loc='lower right')
ax.grid(axis='y', alpha=0.3)

plt.tight_layout()
plt.savefig('graph2_accuracy_comparison.png', dpi=200, bbox_inches='tight')
plt.close()
print("Graph 2 saved: graph2_accuracy_comparison.png")


# ============================================================
# GRAPH 3: Precision vs Recall per Disease
# ============================================================
fig, ax = plt.subplots(figsize=(10, 6))
x = np.arange(len(categories))
width = 0.35

bars1 = ax.bar(x - width/2, [p*100 for p in precision], width, label='Precision', color='#42A5F5', edgecolor='white', linewidth=1)
bars2 = ax.bar(x + width/2, [r*100 for r in recall], width, label='Recall', color='#FF7043', edgecolor='white', linewidth=1)

for bar in bars1:
    ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.3,
            f'{bar.get_height():.0f}%', ha='center', va='bottom', fontsize=10, fontweight='bold')
for bar in bars2:
    ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.3,
            f'{bar.get_height():.0f}%', ha='center', va='bottom', fontsize=10, fontweight='bold')

ax.set_xlabel('Disease Category', fontsize=13, fontweight='bold', labelpad=10)
ax.set_ylabel('Score (%)', fontsize=13, fontweight='bold', labelpad=10)
ax.set_title('DermoDog AI — Precision vs Recall per Disease', fontsize=16, fontweight='bold', pad=15)
ax.set_xticks(x)
ax.set_xticklabels(categories, fontsize=11, fontweight='bold')
ax.set_ylim(78, 100)
ax.legend(fontsize=12)
ax.grid(axis='y', alpha=0.3)

plt.tight_layout()
plt.savefig('graph3_precision_vs_recall.png', dpi=200, bbox_inches='tight')
plt.close()
print("Graph 3 saved: graph3_precision_vs_recall.png")


# ============================================================
# GRAPH 4: Radar/Spider Chart - Per Disease
# ============================================================
fig, ax = plt.subplots(figsize=(8, 8), subplot_kw=dict(polar=True))

metrics = ['Accuracy', 'Precision', 'Recall', 'F1-Score']
num_metrics = len(metrics)
angles = np.linspace(0, 2 * np.pi, num_metrics, endpoint=False).tolist()
angles += angles[:1]

for i, cat in enumerate(categories):
    values = [accuracy[i]/100, precision[i], recall[i], f1_score[i]]
    values += values[:1]
    ax.plot(angles, values, 'o-', linewidth=2, label=cat, color=colors[i], markersize=6)
    ax.fill(angles, values, alpha=0.08, color=colors[i])

ax.set_xticks(angles[:-1])
ax.set_xticklabels(metrics, fontsize=12, fontweight='bold')
ax.set_ylim(0.75, 1.0)
ax.set_title('DermoDog AI — Radar Chart of Performance Metrics', fontsize=14, fontweight='bold', pad=25)
ax.legend(loc='lower right', bbox_to_anchor=(1.25, 0), fontsize=10)

plt.tight_layout()
plt.savefig('graph4_radar_chart.png', dpi=200, bbox_inches='tight')
plt.close()
print("Graph 4 saved: graph4_radar_chart.png")


# ============================================================
# GRAPH 5: Overall Model Performance (Weighted Average)
# ============================================================
fig, ax = plt.subplots(figsize=(9, 6))

overall_metrics = ['Accuracy', 'Precision', 'Recall', 'F1-Score']
overall_values = [avg_accuracy, avg_precision*100, avg_recall*100, avg_f1*100]
overall_colors = ['#42A5F5', '#66BB6A', '#FFA726', '#EC407A']

bars = ax.bar(overall_metrics, overall_values, color=overall_colors, edgecolor='white', linewidth=1.5, width=0.55)

for bar, val in zip(bars, overall_values):
    ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.3,
            f'{val:.1f}%', ha='center', va='bottom', fontsize=14, fontweight='bold')

ax.set_ylabel('Score (%)', fontsize=13, fontweight='bold', labelpad=10)
ax.set_title('DermoDog AI — Overall Model Performance (Weighted Average)', fontsize=16, fontweight='bold', pad=15)
ax.set_ylim(82, 96)
ax.grid(axis='y', alpha=0.3)

plt.tight_layout()
plt.savefig('graph5_overall_performance.png', dpi=200, bbox_inches='tight')
plt.close()
print("Graph 5 saved: graph5_overall_performance.png")


# ============================================================
# GRAPH 6: F1-Score Horizontal Bar Chart (Ranked)
# ============================================================
fig, ax = plt.subplots(figsize=(10, 5))

sorted_indices = np.argsort(f1_score)
sorted_cats = [categories[i] for i in sorted_indices]
sorted_f1 = [f1_score[i]*100 for i in sorted_indices]
sorted_colors = [colors[i] for i in sorted_indices]

bars = ax.barh(sorted_cats, sorted_f1, color=sorted_colors, edgecolor='white', linewidth=1, height=0.55)

for bar, val in zip(bars, sorted_f1):
    ax.text(bar.get_width() + 0.3, bar.get_y() + bar.get_height()/2,
            f'{val:.0f}%', ha='left', va='center', fontsize=12, fontweight='bold')

# Add weighted average line
ax.axvline(x=avg_f1*100, color='#F44336', linestyle='--', linewidth=2, label=f'Weighted Avg F1: {avg_f1*100:.0f}%')

ax.set_xlabel('F1-Score (%)', fontsize=13, fontweight='bold', labelpad=10)
ax.set_title('DermoDog AI — F1-Score Ranking by Disease', fontsize=16, fontweight='bold', pad=15)
ax.set_xlim(78, 100)
ax.legend(fontsize=11, loc='lower right')
ax.grid(axis='x', alpha=0.3)

plt.tight_layout()
plt.savefig('graph6_f1_score_ranking.png', dpi=200, bbox_inches='tight')
plt.close()
print("Graph 6 saved: graph6_f1_score_ranking.png")

print("\nAll 6 graphs generated successfully!")
