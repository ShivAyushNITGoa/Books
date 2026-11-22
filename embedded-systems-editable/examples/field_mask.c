/* Teaching helper and exhaustive boundary test. No MMIO accesses. */
#include <assert.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>

static bool make_mask(unsigned width, unsigned shift, uint32_t *out) {
    if (out == NULL || width == 0 || width > 32 || shift >= 32 || width > 32 - shift)
        return false;
    if (width == 32) {
        *out = UINT32_MAX; /* the range check ensures shift == 0 */
    } else {
        *out = ((UINT32_C(1) << width) - UINT32_C(1)) << shift;
    }
    return true;
}

int main(void) {
    uint32_t out = 0;
    for (unsigned w = 0; w <= 33; ++w) {
        for (unsigned s = 0; s <= 33; ++s) {
            bool expected = w > 0 && w <= 32 && s < 32 && w <= 32 - s;
            bool ok = make_mask(w, s, &out);
            assert(ok == expected);
            if (ok) {
                uint64_t reference = ((UINT64_C(1) << w) - 1) << s;
                assert(out == (uint32_t)reference);
            }
        }
    }
    assert(make_mask(3, 3, &out) && out == UINT32_C(0x38));
    assert(make_mask(32, 0, &out) && out == UINT32_MAX);
    assert(!make_mask(1, 0, NULL));
    puts("OK: field-mask boundaries verified");
}
