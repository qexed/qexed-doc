# AutoDoc 文档系统
> 作者:InotArt
> 更新时间:2026年5月27日
## 温馨提示
本文要求您可具备toml文件的阅读能力,如果不会的话,您可以投喂给AI来了解各值的含义,Toml官网:[toml中文官网](https://toml.io/cn/)
## 为什么要写这玩意
由于 Qexed 处于快速开发阶段，人为的为每一个配置文件toml编写注释会非常的麻烦，顺带在 Qexed 加入AutoDoc前的版本的实现更新注释会丢失注释。故我们开发了AutoDoc文档系统。
## 作用是什么
仅仅只是更新你的配置文件的注释，仅此而已
## 如何使用
默认启用,你也可以编辑配置文件禁用此选项。

## 具体配置
Qexed的AutoDoc在每一个toml文件中，都必定有如下字段
```toml
# ==== AutoDocHeader ====
# 官方文档：https://doc.qexed.com/docs/autodoc/
# 请不要修改 auto_doc_system_ 开头的字段
# 例如: auto_doc_system_lang
# 这些设置是用于自动更新配置文件语言自动注释的
# 但是您可以修改 auto_doc_setting_ 开头的字段
# auto_doc_setting_lang:当前文件独立语言,若为空则使用全局语言
# auto_doc_setting_enable:启用AutoDoc功能，该功能可自动为字段根据语言、版本等信息更新注释,以及可选的值等信息
# 在 "=======================" 下面的注释都不会被系统修改
# 但是在 "=======================" 上面的注释都会被系统修改，请不要修改
# =======================
auto_doc_system_version_hash = "ce1d867cacb7f70f70f1cffb534fae132d6ec57d"
auto_doc_system_lang = "zh-CN"
auto_doc_setting_lang = ""
auto_doc_setting_enable = true
```
下面我们详细介绍对应的值

### auto_doc_system_version_hash Qexed版本哈希
AutoDoc运行时的Qexed版本的`commit hash`,此值是自动更新的。

### auto_doc_system_lang 当前配置文件语言
此值是AutoDoc根据您的全局语言选项和当前配置文件语言设置生成的。
例如中文默认`zh-CN`

### auto_doc_setting_lang 当前配置文件语言设置
为这个配置文件设置其他语言选项，此选项若不设置取用全局语言。设置后 `auto_doc_system` 会更新为此值,默认为空

### auto_doc_setting_enable AutoDoc配置文件系统开关
默认启用,禁用或全局禁用后将不会更新注释。

## 既然有自动文档,那我写注释不就无法正常写了吗?
Qexed的AutoDoc系统只会在限定范围内自动更新，不在这个范围内的注释是不会被修改的