import React from 'react'

function MessageCardSkeleton() {
    return (
        <div className="my-2 rounded-xl border bg-white p-4 shadow-sm w-[300px]">
            <div className="h-32 w-full animate-pulse rounded bg-gray-200" />
            <div className="mt-3 h-10 w-full animate-pulse rounded bg-gray-200" />
        </div>
    )
}

export default MessageCardSkeleton