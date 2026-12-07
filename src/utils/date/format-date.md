# 日期格式化

将日期对象格式化为指定字符串。

## 基础用法

```ts
formatDate(new Date('2026-12-07')) // '2026-12-07'
formatDate(new Date('2026-12-07'), '/') // '2026/12/07'
```

## 实现

```ts
export function formatDate(date: Date, separator = '-'): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return [y, m, d].join(separator)
}
```

## API

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| date | 日期对象 | `Date` | - |
| separator | 分隔符 | `string` | `'-'` |
