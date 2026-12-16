const Docker = require('./Docker');
const getTagCandidates = Docker.__get__('getTagCandidates');

describe('Explicit tag filter priority', () => {
    const tags = ['2.0.0', '2.1.0'];

    const logger = {
        debug: jest.fn(),
        warn: jest.fn(),
    };

    const digestMap = new Map([
        ['test-digest', { tags }],
    ]);

    test.each([
        [
            'include filter survives digest matching',
            '^2\\.0\\.0$',
            undefined,
            ['2.0.0'],
        ],
        [
            'exclude filter survives digest matching',
            undefined,
            '^2\\.1\\.0$',
            ['2.0.0'],
        ],
        [
            'combined filters cannot reintroduce tags',
            '^2\\.0\\.0$',
            '^2\\.0\\.0$',
            [],
        ],
        [
            'unfiltered aliases remain available',
            undefined,
            undefined,
            ['2.1.0', '2.0.0'],
        ],
    ])('%s', (name, includeTags, excludeTags, expected) => {
        const container = {
            includeTags,
            excludeTags,
            image: {
                tag: { value: 'latest', semver: false },
                digest: { value: 'test-digest' },
            },
        };

        expect(
            getTagCandidates(
                container, tags, logger, digestMap,
            ),
        ).toEqual(expected);
    });
});
