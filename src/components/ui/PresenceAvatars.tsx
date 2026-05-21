import { usePresenceStore } from '../../store/presenceStore'

export default function PresenceAvatars() {
  const { remoteUsers, myColor, isConnected } = usePresenceStore()

  if (!isConnected) return null

  return (
    <div className="flex items-center gap-1">
      {/* Online dot */}
      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" title="Connected" />

      {/* My avatar */}
      {myColor && (
        <div
          className="w-7 h-7 rounded-full border-2 border-white dark:border-gray-900 flex items-center justify-center text-white text-[10px] font-bold shadow-sm"
          style={{ backgroundColor: myColor }}
          title="You"
        >
          Y
        </div>
      )}

      {/* Remote users (up to 5 shown) */}
      {remoteUsers.slice(0, 5).map((user) => (
        <div
          key={user.userId}
          className="w-7 h-7 rounded-full border-2 border-white dark:border-gray-900 flex items-center justify-center text-white text-[10px] font-bold shadow-sm -ml-2 first:ml-0"
          style={{ backgroundColor: user.color }}
          title={user.name}
        >
          {user.name.charAt(0).toUpperCase()}
        </div>
      ))}

      {remoteUsers.length > 5 && (
        <div className="w-7 h-7 rounded-full bg-gray-400 border-2 border-white dark:border-gray-900 flex items-center justify-center text-white text-[10px] font-bold shadow-sm -ml-2">
          +{remoteUsers.length - 5}
        </div>
      )}
    </div>
  )
}
