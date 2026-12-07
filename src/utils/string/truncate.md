# 字符串截断

按指定长度截断字符串，并可添加省略号。

## 基础用法

```ts
truncate('Hello World', 5) // 'Hello...'
truncate('Hello World', 5, '~') // 'Hello~'
```

## 实现

```ts
export function truncate(str: string, length: number, suffix = '...'): string {
  if (str.length <= length) return str
  return str.slice(0, length) + suffix
}
```

## API

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| str | 输入字符串 | `string` | - |
| length | 保留长度 | `number` | - |
| suffix | 省略后缀 | `string` | `'...'` |
