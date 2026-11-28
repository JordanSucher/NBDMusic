import { useState, useEffect, useLayoutEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import AudioPlayer from "./AudioPlayer"
import ReportButton from "./ReportButton"
import FollowButton from "./FollowButton"
import TrackActionMenu from "./TrackActionMenu"
import { useQueueAudioContext } from "@/contexts/QueueAudioContext"
import { createReleaseUrl } from "@/utils/slugify"

interface Track {
  id: string
  title: string
  trackNumber: number
  fileName: string
  fileUrl: string
  fileSize: number
  duration: number | null
  mimeType: string
  lyrics: string | null
  _count: {
    listens: number
  }
}

interface TagWithCount {
  name: string
  count: number
}

interface ReleaseCardProps {
  release: {
    id: string
    title: string
    description: string | null
    releaseType: string
    releaseDate: string | null
    artworkUrl: string | null
    uploadedAt: string
    user: {
      username: string
    }
    tags: {
      tag: {
        name: string
      }
    }[]
    tracks: Track[]
  }
  onDelete?: (releaseId: string) => void
  isDeleting?: boolean
}

export default function ReleaseCard({ release, onDelete, isDeleting }: ReleaseCardProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const queueAudio = useQueueAudioContext()
  const [tagCounts, setTagCounts] = useState<TagWithCount[]>([])
  const [currentTrack, setCurrentTrack] = useState(0)
  const [playerKey, setPlayerKey] = useState(0)
  const [expandedLyrics, setExpandedLyrics] = useState<{[trackId: string]: boolean}>({})
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [likedTracks, setLikedTracks] = useState<Set<string>>(new Set())
  const [isMobile, setIsMobile] = useState(false)
  const [touchStartPos, setTouchStartPos] = useState<{x: number, y: number} | null>(null)
  const [isScrolling, setIsScrolling] = useState(false)


  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768 || 'ontouchstart' in window)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Handle scroll detection for mobile
  useEffect(() => {
    if (!isMobile) return

    let scrollTimeout: NodeJS.Timeout

    const handleScroll = () => {
      setIsScrolling(true)
      clearTimeout(scrollTimeout)
      scrollTimeout = setTimeout(() => {
        setIsScrolling(false)
      }, 100)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      clearTimeout(scrollTimeout)
    }
  }, [isMobile])

  useEffect(() => {
    fetchTagCounts()
    fetchLikedStatus()
  }, [session])

  const fetchLikedStatus = async () => {
    if (!session?.user) return

    try {
      const trackIds = release.tracks.map(track => track.id)
      const response = await fetch('/api/tracks/liked-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trackIds })
      })

      if (response.ok) {
        const data = await response.json()
        const liked = new Set<string>()
        Object.entries(data.likedStatus).forEach(([trackId, isLiked]) => {
          if (isLiked) liked.add(trackId)
        })
        setLikedTracks(liked)
      }
    } catch (error) {
      console.error('Error fetching liked status:', error)
    }
  }

  const handleLikeChange = (trackId: string, isLiked: boolean) => {
    setLikedTracks(prev => {
      const newSet = new Set(prev)
      if (isLiked) {
        newSet.add(trackId)
      } else {
        newSet.delete(trackId)
      }
      return newSet
    })
  }


  // Sync local currentTrack state with global queue when it changes
  useEffect(() => {
    if (queueAudio.currentTrack && queueAudio.currentTrack.releaseId === release.id) {
      // Sort tracks and find the index of the currently playing track in this release
      const tracks = [...release.tracks].sort((a, b) => a.trackNumber - b.trackNumber)
      const trackIndex = tracks.findIndex(track => track.id === queueAudio.currentTrack?.id)
      if (trackIndex !== -1) {
        setCurrentTrack(trackIndex)
      }
    }
  }, [queueAudio.currentTrack, release.tracks, release.id])

  // Sync immediately on mount before browser paint to avoid flash
  useLayoutEffect(() => {
    if (queueAudio.currentTrack && queueAudio.currentTrack.releaseId === release.id) {
      const tracks = [...release.tracks].sort((a, b) => a.trackNumber - b.trackNumber)
      const trackIndex = tracks.findIndex(track => track.id === queueAudio.currentTrack?.id)
      if (trackIndex !== -1) {
        setCurrentTrack(trackIndex)
      }
    }
  }, [queueAudio.currentTrack, release.tracks])

  const isScheduledRelease = (releaseDate: string | null) => {
    if (!releaseDate) return false
    return new Date(releaseDate) > new Date()
  }

  const formatReleaseDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString()
  }


  const fetchTagCounts = async () => {
    try {
      const response = await fetch('/api/tags/counts')
      if (response.ok) {
        const data = await response.json()
        setTagCounts(data.tags)
      }
    } catch (err) {
      console.error("Failed to load tag counts:", err)
    }
  }

  const getTagCount = (tagName: string) => {
    const tagData = tagCounts.find(t => t.name === tagName)
    return tagData?.count || 0
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const getTotalDuration = () => {
    return release.tracks.reduce((total, track) => total + (track.duration || 0), 0)
  }

  const getReleaseTypeLabel = (type: string) => {
    const labels = {
      single: 'Single',
      ep: 'EP',
      album: 'Album',
      demo: 'Demo'
    }
    return labels[type as keyof typeof labels] || type
  }

  const sortedTracks = [...release.tracks].sort((a, b) => a.trackNumber - b.trackNumber)
  
  // Compute the actual current track based on queue state
  const actualCurrentTrack = (() => {
    if (queueAudio.currentTrack && queueAudio.currentTrack.releaseId === release.id) {
      const trackIndex = sortedTracks.findIndex(track => track.id === queueAudio.currentTrack?.id)
      return trackIndex !== -1 ? trackIndex : 0
    }
    return 0  // Default to first track if no queue or different release
  })()

  // Check if current user owns this release
  const isOwner = session?.user && 
    (session.user.name === release.user.username || session.user.email === release.user.username)

  const handleDelete = () => {
    if (!onDelete || !isOwner) return
    
    if (confirm("Are you sure you want to delete this release? This will delete all tracks and cannot be undone.")) {
      onDelete(release.id)
    }
  }

  const handleTrackEnd = () => {
    // Auto-advance to next track if there is one
    if (currentTrack < sortedTracks.length - 1) {
      setCurrentTrack(currentTrack + 1)
    }
  }

  const handleNextTrack = () => {
    console.log('🔄 handleNextTrack called')
    queueAudio.nextTrack()
  }

  const handlePrevTrack = () => {
    console.log('🔄 handlePrevTrack called')
    queueAudio.prevTrack()
  }

  const toggleLyrics = (trackId: string) => {
    setExpandedLyrics(prev => ({
      ...prev,
      [trackId]: !prev[trackId]
    }))
  }

  // Touch handling helpers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isMobile) return
    const touch = e.touches[0]
    setTouchStartPos({ x: touch.clientX, y: touch.clientY })
  }

  const handleTouchEnd = (e: React.TouchEvent, callback: () => void) => {
    if (!isMobile) {
      callback()
      return
    }

    // Don't trigger if currently scrolling
    if (isScrolling) {
      setTouchStartPos(null)
      return
    }

    // Don't trigger if no touch start position recorded
    if (!touchStartPos) return

    const touch = e.changedTouches[0]
    const deltaX = Math.abs(touch.clientX - touchStartPos.x)
    const deltaY = Math.abs(touch.clientY - touchStartPos.y)
    const maxTouchMovement = 10 // pixels

    // Only trigger if touch didn't move much (indicates tap, not scroll)
    if (deltaX <= maxTouchMovement && deltaY <= maxTouchMovement) {
      callback()
    }

    setTouchStartPos(null)
  }

  const parseTextWithLinks = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g
    const parts = text.split(urlRegex)
    
    return parts.map((part, index) => {
      if (urlRegex.test(part)) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: '#0000ff',
              textDecoration: 'underline',
              wordBreak: 'break-all'
            }}
          >
            {part}
          </a>
        )
      }
      return part
    })
  }

  const getTruncatedDescription = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text
    
    const urlRegex = /(https?:\/\/[^\s]+)/g
    let truncated = text.slice(0, maxLength)
    let needsEllipsis = true
    
    // Check if we cut off in the middle of a URL
    const lastUrlMatch = [...text.matchAll(urlRegex)].reverse().find(match => {
      const urlStart = match.index!
      const urlEnd = urlStart + match[0].length
      return urlStart < maxLength && urlEnd > maxLength
    })
    
    if (lastUrlMatch) {
      // If we cut a URL, include the complete URL instead
      const urlEnd = lastUrlMatch.index! + lastUrlMatch[0].length
      truncated = text.slice(0, urlEnd)
      
      // If we've included the complete text by rounding up, no ellipsis needed
      if (urlEnd >= text.length) {
        needsEllipsis = false
      }
    }
    
    return truncated + (needsEllipsis ? '...' : '')
  }

  return (
    <div 
      className="song-card"
      style={{
        transition: 'all 0.2s ease'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#f0f0f0'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = '#fff'
      }}
    >
      {/* Release Header with Artwork */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '10px' }}>
        {/* Artwork */}
        {release.artworkUrl ? (
          <div style={{ flexShrink: 0 }}>
            <Link href={createReleaseUrl(release.id, release.title, release.user.username)}>
              <img 
                src={release.artworkUrl} 
                alt={`${release.title} artwork`}
                style={{ 
                  width: '120px', 
                  height: '120px', 
                  objectFit: 'cover',
                  border: '2px solid #000',
                  backgroundColor: '#f0f0f0',
                  cursor: 'pointer'
                }}
              />
            </Link>
          </div>
        ) : (
          <div style={{ 
            width: '120px', 
            height: '120px', 
            flexShrink: 0,
            border: '2px solid #000', 
            backgroundColor: '#f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '11px',
            color: '#666',
            textAlign: 'center'
          }}>
            <Link 
              href={createReleaseUrl(release.id, release.title, release.user.username)}
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                color: '#666',
                cursor: 'pointer'
              }}
            >
              No Artwork
            </Link>
          </div>
        )}

        {/* Release Info */}
        <div style={{ 
          flex: 1,
          minWidth: 0,
          wordBreak: 'break-word',
          overflowWrap: 'break-word'
        }}>
          <div className="song-title">
            <Link 
              href={createReleaseUrl(release.id, release.title, release.user.username)}
              style={{
                textDecoration: 'none',
                color: 'inherit'
              }}
            >
              {release.title}
            </Link>
            <span style={{ 
              fontSize: '11px', 
              marginLeft: '10px', 
              padding: '2px 4px', 
              backgroundColor: '#ddd',
              border: '1px solid #999'
            }}>
              {getReleaseTypeLabel(release.releaseType)}
            </span>
          </div>
          
          <div className="song-meta">
            By: <Link href={`/user/${encodeURIComponent(release.user.username)}`}>
              <strong>{release.user.username}</strong>
            </Link>
            {' '}
            <FollowButton username={release.user.username} variant="link" />
            <br />
            {release.releaseDate && (
              <>
                {isScheduledRelease(release.releaseDate) ? 'Scheduled for' : 'Released'}: {formatReleaseDate(release.releaseDate)}
                <br />
              </>
            )}
            {!release.releaseDate && (
              <>
                Uploaded: {formatDate(release.uploadedAt)}
                <br />
              </>
            )}
            {release.tracks.length} track{release.tracks.length !== 1 ? 's' : ''}
            <br />
            Total duration: {formatDuration(getTotalDuration())}
            {isScheduledRelease(release.releaseDate) && (
              <span style={{ 
                marginLeft: '10px',
                padding: '2px 4px',
                backgroundColor: '#ff9900',
                color: 'white',
                fontSize: '10px',
                fontWeight: 'bold'
              }}>
                SCHEDULED
              </span>
            )}
          </div>

          {release.description && (
          <div style={{ 
            fontSize: '13px', 
            marginTop: '5px',
            fontStyle: 'italic',
            color: '#555'
          }}>
            <div
              style={{ 
                marginBottom: '5px',
                wordBreak: 'break-word',
                overflowWrap: 'break-word'
              }}
            >
{isDescriptionExpanded 
                ? parseTextWithLinks(release.description)
                : parseTextWithLinks(getTruncatedDescription(release.description, 120))
              }
            </div>
            {release.description.length > 120 && (
              <span
                onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'blue',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontFamily: 'Courier New, monospace',
                  marginTop: '4px',
                  padding: '0'
                }}
              >
                {isDescriptionExpanded ? 'less' : 'more'}
              </span>
            )}
          </div>
        )}
        </div>
      </div>

      {/* Tags */}
      {release.tags.length > 0 && (
        <div className="song-tags" style={{ lineHeight: '1.8' }}>
          Tags: {release.tags.map(releaseTag => {
            const count = getTagCount(releaseTag.tag.name)
            return (
              <Link
                key={releaseTag.tag.name}
                href={`/browse?tag=${encodeURIComponent(releaseTag.tag.name)}`}
                className="tag-link"
                style={{ 
                  textDecoration: 'none',
                  display: 'inline-block'
                }}
                onMouseEnter={(e) => {
                  const span = e.currentTarget.querySelector('.tag') as HTMLElement
                  if (span) {
                    span.style.backgroundColor = '#e8e8e8'
                    span.style.backgroundImage = `url("data:image/svg+xml,%3csvg width='4' height='4' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M0 0h1v1H0V0zm2 2h1v1H2V2z' fill='%23bbb'/%3e%3c/svg%3e")`
                  }
                }}
                onMouseLeave={(e) => {
                  const span = e.currentTarget.querySelector('.tag') as HTMLElement
                  if (span) {
                    span.style.backgroundColor = '#f0f0f0'
                    span.style.backgroundImage = `url("data:image/svg+xml,%3csvg width='4' height='4' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M0 0h1v1H0V0zm2 2h1v1H2V2z' fill='%23ccc'/%3e%3c/svg%3e")`
                  }
                }}
              >
                <span 
                  className="tag"
                  style={{
                    backgroundColor: '#f0f0f0',
                    backgroundImage: `url("data:image/svg+xml,%3csvg width='4' height='4' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M0 0h1v1H0V0zm2 2h1v1H2V2z' fill='%23ccc'/%3e%3c/svg%3e")`,
                    backgroundRepeat: 'repeat',
                    color: '#333',
                    border: '1px solid #999',
                    marginBottom: '4px'
                  }}
                >
                  {releaseTag.tag.name} ({count})
                </span>
              </Link>
            )
          })}
        </div>
      )}

      {/* Track List */}
      <div style={{ marginTop: '10px' }}>
        <div style={{ marginBottom: '10px' }}>
          <strong>Tracks:</strong>
        </div>

          {/* Current track player with auto-play support */}
          <div data-release-id={release.id}>
            <AudioPlayer 
              key={playerKey}
              src={sortedTracks[actualCurrentTrack].fileUrl} 
              title={`${sortedTracks[actualCurrentTrack].trackNumber}. ${sortedTracks[actualCurrentTrack].title}`}
              artist={release.user.username}
              trackId={sortedTracks[actualCurrentTrack].id}
              listenCount={sortedTracks[actualCurrentTrack]._count.listens}
              onTrackEnd={handleTrackEnd}
              onNextTrack={handleNextTrack}
              onPrevTrack={handlePrevTrack}
              hasNextTrack={actualCurrentTrack < sortedTracks.length - 1}
              hasPrevTrack={actualCurrentTrack > 0}
              currentTrackIndex={actualCurrentTrack}
              totalTracks={sortedTracks.length}
              autoPlay={true}
              releaseId={release.id}
            />
          </div>

          {/* Track selection */}
          <div style={{ marginTop: '10px' }}>
            {sortedTracks.map((track, index) => {
              // Highlight if this track is the globally current track
              const isActiveGlobalTrack = queueAudio.currentTrack?.id === track.id
              
              return (
                <div key={track.id}>
                  <div
                    onClick={isMobile ? undefined : async () => {
                      console.log('🎮 Track clicked:', track.title, 'index:', index)
                      // Create or switch to release queue and go to this track
                      if (!queueAudio.currentQueue || queueAudio.currentQueue.originalSource?.id !== release.id) {
                        // Create new release queue
                        await queueAudio.playRelease(release.id, index)
                      } else {
                        // Already have this release queue, just go to track
                        queueAudio.goToTrack(index)
                      }
                    }}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={(e) => handleTouchEnd(e, async () => {
                      console.log('🎮 Track touched:', track.title, 'index:', index)
                      // Create or switch to release queue and go to this track
                      if (!queueAudio.currentQueue || queueAudio.currentQueue.originalSource?.id !== release.id) {
                        // Create new release queue
                        await queueAudio.playRelease(release.id, index)
                      } else {
                        // Already have this release queue, just go to track
                        queueAudio.goToTrack(index)
                      }
                    })}
                    style={{
                      padding: isMobile ? '6px 8px' : '4px 8px',
                      margin: '2px 0',
                      backgroundColor: isActiveGlobalTrack ? '#FFFF00' : '#f5f5f5',
                      color: isActiveGlobalTrack ? '#000' : '#000',
                      fontWeight: 'normal',
                      border: isActiveGlobalTrack ? '1px solid #000' : '1px solid #ccc',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontFamily: 'Courier New, monospace',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '8px',
                      flexWrap: 'nowrap',
                      ...(isMobile && {
                        minHeight: '36px', // Reduced minimum touch target size
                        alignItems: 'center',
                        WebkitUserSelect: 'none',
                        userSelect: 'none',
                        WebkitTapHighlightColor: 'rgba(0,0,0,0.1)',
                        touchAction: 'manipulation'
                      })
                    }}
                    onMouseEnter={isMobile ? undefined : (e) => {
                      if (!isActiveGlobalTrack) {
                        e.currentTarget.style.backgroundColor = '#e0e0e0'
                      }
                    }}
                    onMouseLeave={isMobile ? undefined : (e) => {
                      if (!isActiveGlobalTrack) {
                        e.currentTarget.style.backgroundColor = '#f5f5f5'
                      }
                    }}
                  >
                  <span style={{
                    flex: '1',
                    minWidth: '0',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {track.trackNumber}. {track.title}
                    {track.lyrics && (
                      <span
                        className="lyrics-link"
                        onClick={isMobile ? undefined : (e) => {
                          e.stopPropagation()
                          toggleLyrics(track.id)
                        }}
                        onTouchStart={(e) => {
                          e.stopPropagation()
                          handleTouchStart(e)
                        }}
                        onTouchEnd={(e) => {
                          e.stopPropagation()
                          handleTouchEnd(e, () => toggleLyrics(track.id))
                        }}
                        style={{
                          marginLeft: '8px',
                          color: isActiveGlobalTrack ? '#66ccff' : '#0066cc',
                          textDecoration: 'underline',
                          fontSize: '12px',
                          fontFamily: 'Courier New, monospace',
                          fontWeight: isActiveGlobalTrack ? 'bold' : 'normal',
                          position: 'relative',
                          zIndex: 1
                        }}
                        onMouseEnter={isMobile ? undefined : (e) => {
                          e.currentTarget.style.color = isActiveGlobalTrack ? '#99ddff' : '#004499'
                        }}
                        onMouseLeave={isMobile ? undefined : (e) => {
                          e.currentTarget.style.color = isActiveGlobalTrack ? '#66ccff' : '#0066cc'
                        }}
                        title="Toggle lyrics"
                      >
                      lyrics
                      </span>
                    )}
                  </span>
                  <div style={{ 
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    flexShrink: 0
                  }}>
                    <div style={{ 
                      color: isActiveGlobalTrack ? '#000' : '#666', 
                      fontSize: '11px',
                      whiteSpace: 'nowrap',
                      fontFamily: 'Courier New, monospace',
                      fontWeight: 'normal'
                    }}>
                      <span style={{ display: 'inline-block', width: '35px', textAlign: 'right' }}>
                        {track.duration ? formatDuration(track.duration) : '--'}
                      </span>
                      {' • '}
                      <span style={{ display: 'inline-block', width: '60px', textAlign: 'right' }}>
                        {track._count.listens} plays
                      </span>
                    </div>
                    
                    {/* Track Action Menu */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      onTouchEnd={(e) => e.stopPropagation()}
                    >
                      <TrackActionMenu
                        track={{
                          id: track.id,
                          title: track.title,
                          artist: release.user.username,
                          fileUrl: track.fileUrl,
                          duration: track.duration,
                          trackNumber: track.trackNumber,
                          releaseId: release.id,
                          releaseTitle: release.title,
                          listenCount: track._count?.listens || 0,
                          lyrics: track.lyrics
                        }}
                        isOpen={openMenuId === track.id}
                        onToggle={() => setOpenMenuId(openMenuId === track.id ? null : track.id)}
                        onClose={() => setOpenMenuId(null)}
                        context="release"
                        releaseInfo={{
                          id: release.id,
                          title: release.title,
                          artist: release.user.username,
                          artworkUrl: release.artworkUrl
                        }}
                        showLikeAction={true}
                        isLiked={likedTracks.has(track.id)}
                        onLikeChange={handleLikeChange}
                      />
                    </div>
                  </div>
                  </div>
                  {track.lyrics && expandedLyrics[track.id] && (
                    <div style={{
                      padding: '8px',
                      margin: '2px 0',
                      backgroundColor: '#f9f9f9',
                      border: '1px solid #ddd',
                      fontSize: '11px',
                      fontFamily: 'Courier New, monospace',
                      whiteSpace: 'pre-wrap',
                      color: '#444'
                    }}>
                      {track.lyrics}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

      {/* Report (anyone but the owner) */}
      {!isOwner && (
        <div style={{ textAlign: 'right', marginTop: '8px' }}>
          <ReportButton
            targetType="release"
            targetId={release.id}
            label={`${release.title} by ${release.user.username}`}
          />
        </div>
      )}

      {/* Owner Actions */}
      {isOwner && (
        <div style={{ 
          textAlign: 'right', 
          marginTop: '10px',
          paddingTop: '10px',
          borderTop: '1px solid #ccc'
        }}>
          <button
            onClick={() => router.push(`/edit/${release.id}`)}
            style={{
              fontSize: '14px',
              padding: '6px 12px',
              marginRight: '8px',
              cursor: 'pointer',
              fontFamily: 'Courier New, monospace'
            }}
          >
            Edit Release
          </button>
          {onDelete && (
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              style={{
                color: isDeleting ? '#999' : '#cc0000',
                fontSize: '14px',
                padding: '6px 12px',
                cursor: isDeleting ? 'not-allowed' : 'pointer',
                fontFamily: 'Courier New, monospace'
              }}
            >
              {isDeleting ? "Deleting..." : "Delete Release"}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
