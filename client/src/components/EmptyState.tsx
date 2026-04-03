export function EmptyState() {
  return (
    <div role="status" className="flex flex-col items-center justify-center py-16 text-center">
      <p className="text-xl font-semibold text-black">You have no todos</p>
      <p className="mt-2 text-gray-500">Add your first todo to get started</p>
    </div>
  )
}
