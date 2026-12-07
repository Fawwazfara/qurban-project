@Library('shared-library@main') _

appPipeline(
    type: 'nodejs',
    agent: 'docker',
    nodejs: [
        nodeImage: 'node:22-alpine',
        build: [ enabled: true ]
    ],
    security: [
        gitleaks: [ useBundledConfig: true ],
        trivy: [
            enabled: true,
            severity: 'CRITICAL',
            ignoreUnfixed: true,
            failOnFindings: true,
            archiveReport: true
        ]
    ],
    docker: [
        registry: 'ghcr.io',
        credentialsId: 'ghcr-creds',
        imageName: 'fawwazfara/qurbantrack',
        additionalTags: ['latest'],
        scanImage: [
            enabled: true,
            severity: 'CRITICAL',
            ignoreUnfixed: true,
            failOnFindings: true,
            archiveReport: true
        ]
    ]
    // Aktifkan blok di bawah ini saat VPS sudah siap untuk auto-deploy:
    // ,deploy: [
    //     enabled: true,
    //     strategy: 'ssh-compose',
    //     host: 'IP_VPS_ANDA',
    //     user: 'deploy',
    //     credentialsId: 'prod-ssh-key',
    //     remoteDir: '/opt/qurbantrack',
    //     composeFile: 'docker-compose.yml',
    //     service: 'qurbantrack'
    // ]
)
