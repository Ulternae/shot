'use client'

import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CoreEye, CoreEyeSlash } from '@zcorvus/core-react'
import { cn } from '@/lib/utils/cn'

const InputPassword = ({ containerClassName, errorOverlayClassName, className, isInvalid, showErrorLabel = false, ...props }: React.ComponentProps<"input"> & { isInvalid?: boolean, showErrorLabel?: boolean, containerClassName?: string, errorOverlayClassName?: string }) => {
  const [isVisible, setIsVisible] = useState(false)

  const id = useId()

  return (
    <div className={cn('relative', containerClassName)}>
      <Input
        id={id}
        className={cn(className, 'pr-9')}
        isInvalid={isInvalid}
        errorOverlayClassName={cn(errorOverlayClassName, "right-8")}
        showErrorLabel={showErrorLabel}
        {...props}
        type={isVisible ? 'text' : 'password'}
      />
      <Button
        type='button'
        variant='ghost'
        size='icon'
        onClick={() => setIsVisible(prevState => !prevState)}
        className='text-muted-foreground focus-visible:ring-ring/50 top-px bottom-px h-[calc(100%-2px)] absolute right-px rounded-l-none hover:bg-transparent'
      >
        {isVisible ? <CoreEyeSlash /> : <CoreEye />}
        <span className='sr-only'>{isVisible ? 'Hide password' : 'Show password'}</span>
      </Button>
    </div>
  )
}

export { InputPassword }
