# 首字母大写

将字符串的首字母转换为大写。

## 基础用法

```ts
capitalize('hello') // 'Hello'
capitalize('vitepress') // 'Vitepress'
```

## 实现

```ts
export function capitalize(str: string): string {
  if (!str) return str
  return str.charAt(0).toUpperCase() + str.slice(1)
}
```

## API

| 参数 | 说明 | 类型 |
| --- | --- | --- |
| str | 输入字符串 | `string` |
