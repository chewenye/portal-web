// 简体中文 - 验证消息

export default {
  required: '此项为必填项',
  requiredField: '{field}不能为空',
  type: {
    string: '{field}必须是字符串',
    number: '{field}必须是数字',
    boolean: '{field}必须是布尔值',
    integer: '{field}必须是整数',
    float: '{field}必须是浮点数',
    array: '{field}必须是数组',
    object: '{field}必须是对象',
    date: '{field}必须是有效日期',
    email: '请输入有效的邮箱地址',
    url: '请输入有效的URL地址',
    hex: '{field}必须是十六进制',
    phone: '请输入有效的手机号码',
    idCard: '请输入有效的身份证号码',
  },
  length: {
    min: '{field}不能少于 {min} 个字符',
    max: '{field}不能超过 {max} 个字符',
    range: '{field}长度必须在 {min} 到 {max} 个字符之间',
    exact: '{field}长度必须为 {len} 个字符',
  },
  number: {
    min: '{field}不能小于 {min}',
    max: '{field}不能大于 {max}',
    range: '{field}必须在 {min} 到 {max} 之间',
    positive: '{field}必须是正数',
    negative: '{field}必须是负数',
    integer: '{field}必须是整数',
  },
  pattern: {
    mismatch: '{field}格式不正确',
  },
  compare: {
    equal: '{field}必须等于 {target}',
    notEqual: '{field}不能等于 {target}',
    greaterThan: '{field}必须大于 {target}',
    lessThan: '{field}必须小于 {target}',
  },
  custom: {
    password: '密码必须包含字母和数字，长度6-20位',
    passwordConfirm: '两次输入的密码不一致',
    username: '用户名只能包含字母、数字和下划线',
    notAllowed: '不允许的值',
    unique: '{field}已存在',
  },
}
