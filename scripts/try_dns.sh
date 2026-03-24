#!/bin/bash
# 尝试多种域名变体，找出正确的阿里云仓库域名

DNS="223.5.5.5"
echo "=== 尝试解析阿里云镜像仓库域名 ==="
echo ""

DOMAINS=(
  "crpi-tmb5n74b1umrp6b.cn-beijing.personal.cr.aliyuncs.com"
  "crpi-tmb5n7481umrp6b.cn-beijing.personal.cr.aliyuncs.com"
  "crpi-tmb5n74blumrp6b.cn-beijing.personal.cr.aliyuncs.com"
  "crpi-tmb5n748lumrp6b.cn-beijing.personal.cr.aliyuncs.com"
  "crpi-tmb5n7481urnp6b.cn-beijing.personal.cr.aliyuncs.com"
  "crpi-tmb5n74b1urnp6b.cn-beijing.personal.cr.aliyuncs.com"
)

for d in "${DOMAINS[@]}"; do
  result=$(nslookup "$d" "$DNS" 2>&1)
  if echo "$result" | grep -q "NXDOMAIN"; then
    echo "❌ $d"
  else
    ip=$(echo "$result" | grep -A1 "Name:" | grep "Address" | awk '{print $2}')
    echo "✅ $d  →  $ip"
  fi
done

echo ""
echo "如果全部失败，请在阿里云控制台复制完整域名并粘贴到聊天中"
