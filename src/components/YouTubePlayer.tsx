import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { youtubeWatchUrl } from '../lib/links';

// YouTube gömülü oynatıcısı, isteğin hangi siteden geldiğini (referrer) görmek ister.
// Aksi halde "Hata 153" verir. Bu yüzden HTML'i https bir baseUrl ile yüklüyoruz.
const ORIGIN = 'https://kisiselgelisim.app';

function embedHtml(videoId: string): string {
  const src = `https://www.youtube.com/embed/${videoId}?playsinline=1&rel=0&modestbranding=1&origin=${encodeURIComponent(ORIGIN)}`;
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>html,body{margin:0;padding:0;background:#000;height:100%;overflow:hidden}
iframe{position:absolute;inset:0;width:100%;height:100%;border:0}</style>
</head><body>
<iframe src="${src}" referrerpolicy="strict-origin-when-cross-origin"
 allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
 allowfullscreen></iframe>
</body></html>`;
}

export function YouTubePlayer({ videoId, vertical }: { videoId: string; vertical?: boolean }) {
  return (
    <View>
      <View style={[styles.frame, vertical ? styles.vertical : styles.horizontal]}>
        <WebView
          source={{ html: embedHtml(videoId), baseUrl: ORIGIN }}
          style={styles.webview}
          allowsInlineMediaPlayback
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled
          originWhitelist={['*']}
          setSupportMultipleWindows={false}
          // Oynatıcı dışındaki bağlantılar (ör. YouTube logosu) YouTube uygulamasında açılır.
          onShouldStartLoadWithRequest={(req) => {
            const url = req.url;
            if (url.startsWith(ORIGIN) || url.includes('youtube.com/embed') || url === 'about:blank') {
              return true;
            }
            if (req.isTopFrame === false) return true;
            Linking.openURL(url).catch(() => undefined);
            return false;
          }}
        />
      </View>
      <Pressable
        accessibilityRole="link"
        onPress={() => Linking.openURL(youtubeWatchUrl(videoId))}
        style={({ pressed }) => [styles.openBtn, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.openText}>▶ YouTube’da aç</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' },
  horizontal: { aspectRatio: 16 / 9 },
  vertical: { aspectRatio: 9 / 16, maxHeight: 520, alignSelf: 'center' },
  webview: { flex: 1, backgroundColor: '#000' },
  openBtn: { alignSelf: 'flex-start', marginTop: 10, paddingVertical: 6 },
  openText: { color: '#fff', fontWeight: '600', opacity: 0.9 },
});
