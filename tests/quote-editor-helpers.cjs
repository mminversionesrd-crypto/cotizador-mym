const assert=require('node:assert/strict');
async function editQuoteField(page,id,value,select=false){
 const field=page.locator(id),labelled=await field.evaluate(n=>n.closest('.quote-editor-dialog')?.getAttribute('aria-labelledby'));
 if(labelled){await page.locator(`.quote-edit:has(+ dialog[aria-labelledby="${labelled}"]) > summary`).click();}
 if(select)await field.selectOption(value);else await field.fill(value);
 if(labelled){const dialog=page.locator(`dialog[aria-labelledby="${labelled}"]`);await dialog.locator('footer .primary-btn').click();assert(await dialog.isHidden(),id+': guardar debe cerrar el formulario');}
}
module.exports={editQuoteField};
