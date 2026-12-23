import torch
import torch.nn as nn
import torch.nn.functional as F

CLASS_NAMES = ["other", "tall_vegetation", "grassland", "cropland", "built_up", "bare_ground", "water"]
NUM_CLASSES = len(CLASS_NAMES)

class ChannelNorm(nn.Module):
    def __init__(self, dim, eps=1e-6):
        super().__init__()
        self.weight = nn.Parameter(torch.ones(dim))
        self.bias = nn.Parameter(torch.zeros(dim))
        self.eps = eps
    def forward(self, x):
        x = x.permute(0, 2, 3, 1)
        x = F.layer_norm(x, (x.shape[-1],), self.weight, self.bias, self.eps)
        return x.permute(0, 3, 1, 2)

class Mlp(nn.Module):
    def __init__(self, dim):
        super().__init__()
        self.fc1 = nn.Linear(dim, dim * 4)
        self.fc2 = nn.Linear(dim * 4, dim)
    def forward(self, x):
        return self.fc2(F.gelu(self.fc1(x)))

class Block(nn.Module):
    def __init__(self, dim):
        super().__init__()
        self.gamma = nn.Parameter(torch.ones(dim) * 1e-6)
        self.conv_dw = nn.Conv2d(dim, dim, kernel_size=7, padding=3, groups=dim)
        self.norm = nn.LayerNorm(dim, eps=1e-6)
        self.mlp = Mlp(dim)
    def forward(self, x):
        residual = x
        x = self.conv_dw(x)
        x = x.permute(0, 2, 3, 1)
        x = self.norm(x)
        x = self.mlp(x)
        x = self.gamma * x
        x = x.permute(0, 3, 1, 2)
        return residual + x

class Stage(nn.Module):
    def __init__(self, in_dim, out_dim, depth):
        super().__init__()
        if in_dim != out_dim:
            self.downsample = nn.Sequential(
                ChannelNorm(in_dim),
                nn.Conv2d(in_dim, out_dim, kernel_size=2, stride=2),
            )
        self.blocks = nn.ModuleList([Block(out_dim) for _ in range(depth)])
    def forward(self, x):
        if hasattr(self, "downsample"):
            x = self.downsample(x)
        for block in self.blocks:
            x = block(x)
        return x

class Backbone(nn.Module):
    def __init__(self):
        super().__init__()
        self.stem_0 = nn.Conv2d(3, 96, kernel_size=4, stride=4)
        self.stem_1 = ChannelNorm(96)
        self.stages_0 = Stage(96, 96, 3)
        self.stages_1 = Stage(96, 192, 3)
        self.stages_2 = Stage(192, 384, 27)
        self.stages_3 = Stage(384, 768, 3)
    def forward(self, x):
        x = self.stem_1(self.stem_0(x))
        f0 = self.stages_0(x)
        f1 = self.stages_1(f0)
        f2 = self.stages_2(f1)
        f3 = self.stages_3(f2)
        return [f0, f1, f2, f3]

class Head(nn.Module):
    def __init__(self):
        super().__init__()
        self.laterals = nn.ModuleList([
            nn.Conv2d(96, 128, kernel_size=1),
            nn.Conv2d(192, 128, kernel_size=1),
            nn.Conv2d(384, 128, kernel_size=1),
            nn.Conv2d(768, 128, kernel_size=1),
        ])
        self.smooth = nn.ModuleList([
            nn.Sequential(
                nn.Conv2d(128, 128, kernel_size=3, padding=1),
                nn.GroupNorm(32, 128),
                nn.GELU(),
            )
            for _ in range(4)
        ])
        self.fuse = nn.Sequential(
            nn.Conv2d(512, 128, kernel_size=3, padding=1),
            nn.GroupNorm(32, 128),
            nn.GELU(),
            nn.Dropout2d(0.1),
            nn.Conv2d(128, 128, kernel_size=3, padding=1),
            nn.GroupNorm(32, 128),
            nn.GELU(),
        )
        self.classifier = nn.Conv2d(128, NUM_CLASSES, kernel_size=1)
    def forward(self, features):
        projected = [lateral(f) for lateral, f in zip(self.laterals, features)]
        for i in range(len(projected) - 2, -1, -1):
            projected[i] = projected[i] + F.interpolate(
                projected[i + 1], size=projected[i].shape[-2:],
                mode="bilinear", align_corners=False,
            )
        smoothed = [smooth(p) for smooth, p in zip(self.smooth, projected)]
        target_size = smoothed[0].shape[-2:]
        fused = torch.cat([
            F.interpolate(s, size=target_size, mode="bilinear", align_corners=False)
            for s in smoothed
        ], dim=1)
        return self.classifier(self.fuse(fused))

class SegModel(nn.Module):
    def __init__(self):
        super().__init__()
        self.backbone = Backbone()
        self.head = Head()
    def forward(self, x):
        logits = self.head(self.backbone(x))
        if logits.shape[-2:] != x.shape[-2:]:
            logits = F.interpolate(logits, size=x.shape[-2:], mode="bilinear", align_corners=False)
        return logits

def load_model(checkpoint_path, device=None):
    if device is None:
        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    try:
        ckpt = torch.load(checkpoint_path, map_location="cpu", weights_only=False)
    except TypeError:
        ckpt = torch.load(checkpoint_path, map_location="cpu")
    model = SegModel()
    model.load_state_dict(ckpt["state_dict"], strict=True)
    model.to(device)
    model.eval()
    return model, ckpt.get("class_names", CLASS_NAMES), ckpt
