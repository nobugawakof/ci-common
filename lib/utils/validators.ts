import net from 'net'

/**
 * 检测字符串是否为 IP 地址（支持 IPv4 和 IPv6）
 * @returns 0: 无效, 4: IPv4, 6: IPv6
 */
export const isIP = (value: string): 0 | 4 | 6 => net.isIP(value) as 0 | 4 | 6
