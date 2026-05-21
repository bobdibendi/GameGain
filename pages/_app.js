import '../styles/globals.css'
import Head from 'next/head'

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>GameGain — Joue & Gagne</title>
        <meta name="description" content="Mini-jeux gratuits en ligne. Joue, grimpe au classement et gagne des récompenses." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        {/* ====================================================
            REMPLACE PAR TON CODE ADSENSE RÉEL APRÈS VALIDATION
            <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossOrigin="anonymous" />
            ==================================================== */}
      </Head>
      <Component {...pageProps} />
    </>
  )
}
