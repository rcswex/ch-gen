# 交互演算与本地复算

在解压所得目录中运行 `python -B -X utf8 plates.py`，需要 Python 3.10 或更高版本。主程序只用标准库，不联网。若要保存结果，可在命令后加 `> results.json`。

|节号|模型|可独立核对的内容|
|---|---|---|
|2.6|一次写入|generator/model.py 的一步转移和首次写入|
|4.1|点与体积|plates.py 中的 display|
|5.2|最短试探|generator/probes.py 的固定序列与决策树|
|6.5|测量与余态|plates.py 中的 reset，按分数计算|
|6.7|报警器|assembly/assembler.py 的 concentration_check，另有常读、覆字和联机例程|
|6.8|量子擦除|assembly/assembler.py 的 eraser_check|
|6.9|受控激发|assembly/coupling.py 的四格振幅和两种概率|
|6.10|相位反馈|assembly/hybrid.py 的四种接法|
|7.3|自转与周期|generator/oscillations.py|
|9.7|梦中梦|assembly/dream.py 的开关采样和出口登记|
|10.2|三种预言|generator/compare.py|
|10.9|传识与封识|assembly/cognition.py 的 transmit|
|10.10|睡眠周期|sleep/sleep_record.py 按分期和两段眼电复算，原始记录获取和许可见该目录《读我》|
|10.11、10.12|造梦与录梦|assembly/dream.py 生成、删节、接收和续写四项意频|
|11.8、11.9|双手与定位|channels_clinical.py 的时序试件和两点拟合|
|12.4|生成次序|plates.py 中的 hearing|
|13.6|认领与许可|permission_check.py 的五次选择、四次试验的穷举以及七种许可记录的两套执行结果|
|16.9|底层架构|assembly/tables/chip.json 内的布线、答表和分支记录|
|17.1|妙与所指|plates.py 中的 lost|

## 按模型重算

- 逐条重读四位机的程序，可在 assembly 目录运行 `python -B -X utf8 verify.py`。指令、码表、示例和各项开关的用法见其中的说明。
- 复核睡眠分期时，程序直接使用本地的 SC4001.json。给它原始 EDF 所在的文件夹路径还可从头截取、核对。梦境和眼动的演算数据与实测资料分开保存。
- 主程序按已经保存的理想编译记录核对门数。若需重新编译 194 份电路，并逐支核对动态程序，请另在本地安装 Qiskit 2.6.3 和 qiskit-qasm3-import 0.6.0，在 assembly 目录运行 `python -B -X utf8 check_chip.py --file report.json`。请选择尚不存在的输出文件名。这里没有真机读数，也没有云端付费调用。

报警器的异常包、梦流登记、双手任务、位置和治疗选择均为书中设例。演算不读取人体资料。
