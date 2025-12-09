import { BadRequestException } from '@nestjs/common'

export function extractJson(content: any) {
  if (typeof content !== 'string') {
    return null
  }

  const json_regex = /```json\n([\s\S]*?)\n```/
  const match = content.match(json_regex)

  if (match && match[1]) {
    try {
      return JSON.parse(match[1])
    } catch (error) {
      console.error('Failed to parse JSON:', error)
      return null
    }
  }

  throw new BadRequestException(content)
}
