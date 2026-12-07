# 数值限制

将数值限制在指定范围内。

## 基础用法

```ts
clamp(15, 0, 10) // 10
clamp(-5, 0, 10) // 0
clamp(5, 0, 10) // 5
```

## 实现

```ts
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}
```

## API

| 参数 | 说明 | 类型 |
| --- | --- | --- |
| value | 输入数值 | `number` |
| min | 最小值 | `number` |
| max | 最大值 | `number` |
