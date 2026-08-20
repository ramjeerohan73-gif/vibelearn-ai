import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export function EducationBooksAnimation() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Scene setup with premium quality
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 1000)
    camera.position.set(0, 4, 12)
    camera.lookAt(0, 1.5, 0)

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    })
    renderer.setSize(400, 400)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.3
    renderer.outputColorSpace = THREE.SRGBColorSpace
    containerRef.current.appendChild(renderer.domElement)

    // Premium lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambientLight)

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.5)
    mainLight.position.set(8, 15, 10)
    mainLight.castShadow = true
    mainLight.shadow.mapSize.width = 4096
    mainLight.shadow.mapSize.height = 4096
    mainLight.shadow.camera.near = 0.5
    mainLight.shadow.camera.far = 50
    mainLight.shadow.camera.left = -15
    mainLight.shadow.camera.right = 15
    mainLight.shadow.camera.top = 15
    mainLight.shadow.camera.bottom = -15
    mainLight.shadow.bias = -0.0001
    scene.add(mainLight)

    const fillLight = new THREE.DirectionalLight(0x88ccff, 0.4)
    fillLight.position.set(-8, 8, -8)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0xffaa44, 0.5)
    rimLight.position.set(0, 8, -15)
    scene.add(rimLight)

    const topLight = new THREE.DirectionalLight(0xffffff, 0.3)
    topLight.position.set(0, 20, 0)
    scene.add(topLight)

    // Ground plane for shadows with soft material
    const groundGeometry = new THREE.PlaneGeometry(30, 30)
    const groundMaterial = new THREE.ShadowMaterial({ 
      opacity: 0.25,
      transparent: true
    })
    const ground = new THREE.Mesh(groundGeometry, groundMaterial)
    ground.rotation.x = -Math.PI / 2
    ground.position.y = 0
    ground.receiveShadow = true
    scene.add(ground)

    // Create realistic book with detailed geometry
    const createRealisticBook = (color: number, _index: number) => {
      const bookGroup = new THREE.Group()

      // Book dimensions
      const width = 2.2
      const height = 0.35
      const depth = 3.2

      // Cover material with realistic properties
      const coverMaterial = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.7,
        metalness: 0.05,
        envMapIntensity: 0.5,
      })

      // Main book body with rounded corners
      const bodyGeometry = new THREE.BoxGeometry(width, height, depth)
      const body = new THREE.Mesh(bodyGeometry, coverMaterial)
      body.castShadow = true
      body.receiveShadow = true
      bookGroup.add(body)

      // Spine detail
      const spineGeometry = new THREE.BoxGeometry(0.15, height + 0.02, depth + 0.02)
      const spine = new THREE.Mesh(spineGeometry, new THREE.MeshStandardMaterial({
        color: new THREE.Color(color).multiplyScalar(0.8),
        roughness: 0.8,
        metalness: 0.02,
      }))
      spine.position.x = -width / 2
      spine.castShadow = true
      bookGroup.add(spine)

      // Pages visible from side
      const pagesMaterial = new THREE.MeshStandardMaterial({
        color: 0xfffff0,
        roughness: 0.9,
        metalness: 0.0,
      })

      const pagesGeometry = new THREE.BoxGeometry(width - 0.3, height - 0.05, depth - 0.1)
      const pages = new THREE.Mesh(pagesGeometry, pagesMaterial)
      pages.position.x = width / 2 - 0.15
      pages.castShadow = true
      bookGroup.add(pages)

      // Page lines detail
      const lineGeometry = new THREE.BoxGeometry(0.02, height - 0.1, depth - 0.2)
      const lineMaterial = new THREE.MeshStandardMaterial({
        color: 0xeeeeee,
        roughness: 0.95,
      })
      
      for (let i = 0; i < 5; i++) {
        const line = new THREE.Mesh(lineGeometry, lineMaterial)
        line.position.set(width / 2 - 0.25 - i * 0.05, 0, 0)
        bookGroup.add(line)
      }

      // Cover texture overlay
      const coverOverlayGeometry = new THREE.PlaneGeometry(width - 0.1, height - 0.1)
      const coverOverlayMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color).multiplyScalar(1.1),
        roughness: 0.6,
        metalness: 0.08,
        transparent: true,
        opacity: 0.3,
      })
      const coverOverlay = new THREE.Mesh(coverOverlayGeometry, coverOverlayMaterial)
      coverOverlay.position.set(0, height / 2 + 0.01, depth / 2 + 0.01)
      coverOverlay.rotation.x = -Math.PI / 2
      bookGroup.add(coverOverlay)

      return bookGroup
    }

    // Book colors with premium palette
    const bookColors = [
      { color: 0x8B4513, name: 'brown' }, // Premium leather brown
      { color: 0x1E3A5F, name: 'navy' },  // Deep navy blue
      { color: 0x2E7D32, name: 'green' }, // Forest green
      { color: 0x7B1FA2, name: 'purple' }, // Royal purple
    ]

    // Create books
    const books: THREE.Group[] = []
    bookColors.forEach((bookColor, index) => {
      const book = createRealisticBook(bookColor.color, index)
      
      // Initial position (high in the sky)
      book.position.set(
        (Math.random() - 0.5) * 5,
        20 + index * 4,
        (Math.random() - 0.5) * 3
      )
      
      // Random initial rotation
      book.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      )
      
      scene.add(book)
      books.push(book)
    })

    // Create realistic coffee cup
    const createCoffeeCup = () => {
      const cupGroup = new THREE.Group()

      // Cup body
      const cupGeometry = new THREE.CylinderGeometry(0.5, 0.6, 1.2, 32)
      const cupMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.2,
        metalness: 0.05,
        envMapIntensity: 0.3,
      })
      const cup = new THREE.Mesh(cupGeometry, cupMaterial)
      cup.castShadow = true
      cup.receiveShadow = true
      cupGroup.add(cup)

      // Coffee inside
      const coffeeGeometry = new THREE.CylinderGeometry(0.45, 0.45, 0.1, 32)
      const coffeeMaterial = new THREE.MeshStandardMaterial({
        color: 0x3d2314,
        roughness: 0.9,
        metalness: 0.0,
      })
      const coffee = new THREE.Mesh(coffeeGeometry, coffeeMaterial)
      coffee.position.y = 0.4
      cupGroup.add(coffee)

      // Cup handle
      const handleGeometry = new THREE.TorusGeometry(0.35, 0.1, 16, 32, Math.PI * 0.7)
      const handle = new THREE.Mesh(handleGeometry, cupMaterial)
      handle.position.set(0.65, 0, 0)
      handle.rotation.y = Math.PI / 2
      handle.castShadow = true
      cupGroup.add(handle)

      // Saucer
      const saucerGeometry = new THREE.CylinderGeometry(0.8, 0.9, 0.08, 32)
      const saucer = new THREE.Mesh(saucerGeometry, cupMaterial)
      saucer.position.y = -0.6
      saucer.castShadow = true
      saucer.receiveShadow = true
      cupGroup.add(saucer)

      return cupGroup
    }

    const coffeeCup = createCoffeeCup()
    coffeeCup.position.set(4, 0.6, 2.5)
    coffeeCup.rotation.y = -0.3
    scene.add(coffeeCup)

    // Create realistic pencil
    const createPencil = () => {
      const pencilGroup = new THREE.Group()

      // Pencil body with hexagonal shape approximation
      const bodyGeometry = new THREE.CylinderGeometry(0.12, 0.12, 3, 6)
      const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFD700,
        roughness: 0.3,
        metalness: 0.3,
        envMapIntensity: 0.4,
      })
      const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
      body.castShadow = true
      pencilGroup.add(body)

      // Pencil tip (wood)
      const tipGeometry = new THREE.ConeGeometry(0.12, 0.4, 6)
      const tipMaterial = new THREE.MeshStandardMaterial({
        color: 0xDEB887,
        roughness: 0.8,
        metalness: 0.0,
      })
      const tip = new THREE.Mesh(tipGeometry, tipMaterial)
      tip.position.y = -1.6
      tip.rotation.z = Math.PI
      pencilGroup.add(tip)

      // Graphite point
      const graphiteGeometry = new THREE.ConeGeometry(0.04, 0.15, 16)
      const graphiteMaterial = new THREE.MeshStandardMaterial({
        color: 0x2F2F2F,
        roughness: 0.9,
        metalness: 0.0,
      })
      const graphite = new THREE.Mesh(graphiteGeometry, graphiteMaterial)
      graphite.position.y = -1.9
      graphite.rotation.z = Math.PI
      pencilGroup.add(graphite)

      // Eraser
      const eraserGeometry = new THREE.CylinderGeometry(0.12, 0.12, 0.3, 16)
      const eraserMaterial = new THREE.MeshStandardMaterial({
        color: 0xFF69B4,
        roughness: 0.8,
        metalness: 0.0,
      })
      const eraser = new THREE.Mesh(eraserGeometry, eraserMaterial)
      eraser.position.y = 1.6
      pencilGroup.add(eraser)

      // Metal band
      const bandGeometry = new THREE.CylinderGeometry(0.13, 0.13, 0.15, 16)
      const bandMaterial = new THREE.MeshStandardMaterial({
        color: 0xC0C0C0,
        roughness: 0.2,
        metalness: 0.9,
        envMapIntensity: 0.8,
      })
      const band = new THREE.Mesh(bandGeometry, bandMaterial)
      band.position.y = 1.4
      pencilGroup.add(band)

      return pencilGroup
    }

    const pencil = createPencil()
    pencil.position.set(-4, 0.8, 2)
    pencil.rotation.z = Math.PI / 8
    pencil.rotation.x = 0.2
    scene.add(pencil)

    // Create Pixar-quality emoji
    const createEmoji = () => {
      const emojiGroup = new THREE.Group()

      // Face with subsurface scattering material
      const faceGeometry = new THREE.SphereGeometry(0.8, 64, 64)
      const faceMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFD93D,
        roughness: 0.4,
        metalness: 0.0,
        envMapIntensity: 0.3,
      })
      const face = new THREE.Mesh(faceGeometry, faceMaterial)
      face.castShadow = true
      emojiGroup.add(face)

      // Eyes with detailed geometry
      const eyeWhiteGeometry = new THREE.SphereGeometry(0.18, 32, 32)
      const eyeWhiteMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.2,
        metalness: 0.0,
      })

      const leftEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial)
      leftEyeWhite.position.set(-0.25, 0.15, 0.7)
      emojiGroup.add(leftEyeWhite)

      const rightEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial)
      rightEyeWhite.position.set(0.25, 0.15, 0.7)
      emojiGroup.add(rightEyeWhite)

      // Pupils
      const pupilGeometry = new THREE.SphereGeometry(0.1, 32, 32)
      const pupilMaterial = new THREE.MeshStandardMaterial({
        color: 0x000000,
        roughness: 0.1,
        metalness: 0.0,
      })

      const leftPupil = new THREE.Mesh(pupilGeometry, pupilMaterial)
      leftPupil.position.set(-0.25, 0.15, 0.85)
      emojiGroup.add(leftPupil)

      const rightPupil = new THREE.Mesh(pupilGeometry, pupilMaterial)
      rightPupil.position.set(0.25, 0.15, 0.85)
      emojiGroup.add(rightPupil)

      // Eye shine
      const shineGeometry = new THREE.SphereGeometry(0.04, 16, 16)
      const shineMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.0,
        metalness: 0.0,
        emissive: 0xffffff,
        emissiveIntensity: 0.5,
      })

      const leftShine = new THREE.Mesh(shineGeometry, shineMaterial)
      leftShine.position.set(-0.3, 0.2, 0.9)
      emojiGroup.add(leftShine)

      const rightShine = new THREE.Mesh(shineGeometry, shineMaterial)
      rightShine.position.set(0.2, 0.2, 0.9)
      emojiGroup.add(rightShine)

      // Smile with proper geometry
      const smileGeometry = new THREE.TorusGeometry(0.35, 0.08, 32, 64, Math.PI)
      const smileMaterial = new THREE.MeshStandardMaterial({
        color: 0x000000,
        roughness: 0.3,
        metalness: 0.0,
      })
      const smile = new THREE.Mesh(smileGeometry, smileMaterial)
      smile.position.set(0, -0.2, 0.7)
      smile.rotation.x = Math.PI
      emojiGroup.add(smile)

      // Cheeks with subtle blush
      const cheekGeometry = new THREE.SphereGeometry(0.15, 32, 32)
      const cheekMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFB6C1,
        roughness: 0.6,
        metalness: 0.0,
        transparent: true,
        opacity: 0.6,
      })

      const leftCheek = new THREE.Mesh(cheekGeometry, cheekMaterial)
      leftCheek.position.set(-0.5, -0.1, 0.6)
      leftCheek.scale.set(1, 0.6, 0.5)
      emojiGroup.add(leftCheek)

      const rightCheek = new THREE.Mesh(cheekGeometry, cheekMaterial)
      rightCheek.position.set(0.5, -0.1, 0.6)
      rightCheek.scale.set(1, 0.6, 0.5)
      emojiGroup.add(rightCheek)

      return emojiGroup
    }

    const emoji = createEmoji()
    emoji.position.set(-3.5, 1.2, -2)
    emoji.rotation.y = 0.5
    scene.add(emoji)

    // Animation variables
    let startTime: number | null = null
    const animationDuration = 5000 // 5 seconds for entrance
    const stackPositions = [
      { y: 0.2, z: 0, rotation: 0 },
      { y: 0.55, z: 0, rotation: 0 },
      { y: 0.9, z: 0, rotation: 0 },
      { y: 1.25, z: 0, rotation: 0 },
    ]

    // Camera animation
    const cameraStartPos = { x: 0, y: 8, z: 15 }
    const cameraEndPos = { x: 0, y: 4, z: 12 }

    // Wait 1 second before starting animation
    setTimeout(() => {
      startTime = Date.now()
    }, 1000)

    // Animation loop with premium easing
    const animate = () => {
      requestAnimationFrame(animate)

      if (startTime) {
        const elapsed = Date.now() - startTime
        const progress = Math.min(elapsed / animationDuration, 1)

        // Camera movement
        const cameraProgress = Math.min(elapsed / 3000, 1)
        const cameraEase = 1 - Math.pow(1 - cameraProgress, 3)
        camera.position.x = cameraStartPos.x + (cameraEndPos.x - cameraStartPos.x) * cameraEase
        camera.position.y = cameraStartPos.y + (cameraEndPos.y - cameraStartPos.y) * cameraEase
        camera.position.z = cameraStartPos.z + (cameraEndPos.z - cameraStartPos.z) * cameraEase
        camera.lookAt(0, 1.5, 0)

        // Animate books falling with premium physics
        books.forEach((book, index) => {
          const bookDelay = index * 800 // 800ms delay between each book
          const bookProgress = Math.max(0, Math.min((elapsed - bookDelay) / 2000, 1))

          if (bookProgress > 0) {
            // Premium easing function (ease-out-cubic)
            const easeOut = 1 - Math.pow(1 - bookProgress, 3)

            // Fall from sky to stack position
            const startY = 20 + index * 4
            const targetY = stackPositions[index].y
            book.position.y = startY - (startY - targetY) * easeOut

            // X and Z position interpolation
            book.position.x = book.position.x * (1 - easeOut * 0.9)
            book.position.z = book.position.z * (1 - easeOut * 0.9)

            // Rotation during fall with damping
            book.rotation.x = book.rotation.x * (1 - easeOut * 0.85)
            book.rotation.y = book.rotation.y * (1 - easeOut * 0.85)
            book.rotation.z = book.rotation.z * (1 - easeOut * 0.85)

            // Premium bounce effect with multiple bounces
            if (bookProgress > 0.75) {
              const bounceProgress = (bookProgress - 0.75) / 0.25
              const bounce = Math.sin(bounceProgress * Math.PI * 2) * 0.15 * Math.pow(1 - bounceProgress, 2)
              book.position.y += bounce
            }

            // Final position alignment with smooth settling
            if (bookProgress >= 1) {
              book.position.x = 0
              book.position.z = stackPositions[index].z
              book.rotation.x = stackPositions[index].rotation
              book.rotation.y = stackPositions[index].rotation
              book.rotation.z = stackPositions[index].rotation
            }
          }
        })

        // Floating animation after books land
        if (progress >= 1) {
          const floatProgress = (elapsed - animationDuration) / 1000
          const floatOffset = Math.sin(floatProgress * 1.5) * 0.03

          books.forEach((book, index) => {
            book.position.y = stackPositions[index].y + floatOffset
          })

          // Float other elements with different phases
          coffeeCup.position.y = 0.6 + Math.sin(floatProgress * 1.2 + 0.5) * 0.02
          coffeeCup.rotation.y = -0.3 + Math.sin(floatProgress * 0.5) * 0.05
          
          pencil.position.y = 0.8 + Math.sin(floatProgress * 1.8 + 1) * 0.03
          pencil.rotation.z = Math.PI / 8 + Math.sin(floatProgress * 0.7) * 0.05
          
          emoji.position.y = 1.2 + Math.sin(floatProgress * 2 + 1.5) * 0.05
          emoji.rotation.y = 0.5 + Math.sin(floatProgress * 0.8) * 0.3
        }
      }

      renderer.render(scene, camera)
    }

    animate()

    // Handle resize
    const handleResize = () => {
      const container = containerRef.current
      if (container) {
        const size = Math.min(container.clientWidth, 400)
        renderer.setSize(size, size)
        camera.aspect = 1
        camera.updateProjectionMatrix()
      }
    }

    window.addEventListener('resize', handleResize)
    handleResize()

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize)
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement)
      }
      renderer.dispose()
      scene.clear()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="education-books-animation"
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    />
  )
}
