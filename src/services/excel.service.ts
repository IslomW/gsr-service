import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import * as ExcelJS from 'exceljs'
import { Response } from 'express'
import * as fs from 'fs'
import { Model } from 'mongoose'
import * as path from 'path'

import { Batch, BatchDocument } from 'src/models/batch.schema'

export interface ExcelColumn {
  header: string
  key: string
  width?: number
}

export interface ExcelCellStyle {
  font?: Partial<ExcelJS.Font>
  fill?: Partial<ExcelJS.Fill>
  alignment?: Partial<ExcelJS.Alignment>
  border?: Partial<ExcelJS.Borders>
}

@Injectable()
export class ExcelService {
  constructor(
    @InjectModel(Batch.name) private batchModel: Model<BatchDocument>,
  ) {}
  async exportToExcel(
    worksheetName: string,
    columns: ExcelColumn[],
    rows: any[],
    fileName: string,
    res: Response,
    cellStyles?: {
      header?: ExcelCellStyle
      rows?: ExcelCellStyle
    },
  ) {
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet(worksheetName)

    // Set Columns
    worksheet.columns = columns

    // Apply header style if given
    if (cellStyles?.header) {
      worksheet.getRow(1).eachCell((cell) => {
        Object.assign(cell, {
          style: {
            font: cellStyles.header.font,
            fill: cellStyles.header.fill,
            alignment: cellStyles.header.alignment,
            border: cellStyles.header.border,
          },
        })
      })
    }

    // Add and style rows
    rows.forEach((rowData) => {
      const row = worksheet.addRow(rowData)

      if (cellStyles?.rows) {
        row.eachCell((cell) => {
          Object.assign(cell, {
            style: {
              font: cellStyles.rows.font,
              fill: cellStyles.rows.fill,
              alignment: cellStyles.rows.alignment,
              border: cellStyles.rows.border,
            },
          })
        })
      }
    })

    // Send to client
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    )
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=${fileName}.xlsx`,
    )

    await workbook.xlsx.write(res)
    res.end()
  }

  async addInvoiceSheet(
    workbook: ExcelJS.Workbook,
    batch: any,
    products: {
      name: string
      tnved: string
      unit: string
      quantity: number
      unitPrice: number
      total: number
    }[],
  ) {
    const sheet = workbook.addWorksheet('Invoice')

    sheet.columns = [
      { width: 5 },
      { width: 40 },
      { width: 15 },
      { width: 8 },
      { width: 10 },
      { width: 10 },
      { width: 12 },
    ]

    const add_border_to_range = (
      startRow: number,
      startCol: number,
      endRow: number,
      endCol: number,
      borderStyle: ExcelJS.BorderStyle = 'thin',
    ) => {
      for (let row = startRow; row <= endRow; row++) {
        for (let col = startCol; col <= endCol; col++) {
          const cell = sheet.getCell(row, col)
          cell.border = {
            top: { style: borderStyle },
            left: { style: borderStyle },
            bottom: { style: borderStyle },
            right: { style: borderStyle },
          }
        }
      }
    }

    // ==== HEADER ====
    sheet.mergeCells('A2:B4')
    sheet.getCell('A2').value =
      'SHENZHEN SUNSHINE INTERNATIONAL LOGISTICS CO.,LTD'
    sheet.getCell('A2').alignment = {
      horizontal: 'center',
      vertical: 'middle',
      wrapText: true,
    }
    sheet.getCell('A2').font = { size: 14, bold: true }
    sheet.getCell('A2').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFEEED6' },
    }

    sheet.mergeCells('C2:G4')
    sheet.getCell('C2').value = 'I N V O I C E'
    sheet.getCell('C2').alignment = { horizontal: 'center', vertical: 'middle' }
    sheet.getCell('C2').font = { size: 16, bold: true }
    sheet.getCell('C2').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFEEED6' },
    }

    add_border_to_range(2, 1, 4, 7)

    sheet.getCell('B6').value = 'Invoice № :'
    sheet.getCell('B6').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.getCell('C6').value = batch.extra_info.invoice_number
    sheet.getCell('C6').font = { bold: true, color: { argb: 'FF000000' } }

    sheet.getCell('B7').value = 'Date :'
    sheet.getCell('B7').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.getCell('C7').value = batch.extra_info.invoiced_date

    add_border_to_range(6, 1, 7, 7)

    sheet.getCell('B9').value = 'Sender/Отправитель:'
    sheet.getCell('B9').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.mergeCells('C9:G11')
    sheet.getCell('C9').value =
      'SHENZHEN SUNSHINE INTERNATIONAL LOGISTICS CO.,LTD\nADD:Room 1505,No.15, Niuliangian Building , minzhi road,Longhua new'
    sheet.getCell('C9').alignment = { wrapText: true, vertical: 'middle' }
    sheet.getCell('C9').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.getCell('C9').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFFFF' },
    }

    add_border_to_range(9, 1, 11, 7)

    sheet.getCell('B13').value = 'Seller/Продавец'
    sheet.getCell('B13').font = {
      bold: true,
      italic: true,
      color: { argb: 'FF000000' },
    }
    sheet.mergeCells('C13:G13')
    sheet.getCell('C13').value = 'Yongkang Xuanping Trading Co.LTD'
    sheet.getCell('C13').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.getCell('C13').alignment = { vertical: 'middle' }

    sheet.getCell('B14').value = 'contract/контракт'
    sheet.getCell('B14').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.mergeCells('C14:G14')
    sheet.getCell('C14').value = '№24ZMT105000 or 11.07.2024'
    sheet.getCell('C14').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.getCell('C14').alignment = { vertical: 'middle' }

    add_border_to_range(13, 1, 14, 7)

    sheet.getCell('B16').value = 'Consignee/Получатель:'
    sheet.getCell('B16').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.mergeCells('C16:G18')
    sheet.getCell('C16').value =
      '"IMEKS SERVICE" LLC\nTashkent city, Shayhontoxur district, Ukchi\nMFY. Navoiy area, 27 Тел.: (+998) 974606667'
    sheet.getCell('C16').alignment = { wrapText: true, vertical: 'middle' }
    sheet.getCell('C16').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.getCell('C16').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFFFF' },
    }

    add_border_to_range(16, 1, 18, 7)

    sheet.getCell('B20').value = 'Transportation method/Способ транспортировки:'
    sheet.getCell('B20').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.getCell('C20').value = 'Авто'
    sheet.getCell('C20').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.getCell('F20').value = 'Андижан'
    sheet.getCell('F20').font = { bold: true, color: { argb: 'FF000000' } }

    sheet.getCell('B21').value = 'Delivery terms/Условия поставки'
    sheet.getCell('B21').font = { bold: true, color: { argb: 'FF000000' } }
    sheet.getCell('C21').value = 'CIP Андижан'
    sheet.getCell('C21').font = { bold: true, color: { argb: 'FF000000' } }

    add_border_to_range(20, 1, 21, 7)

    // ==== TABLE HEADERS ====
    for (let col = 1; col <= 7; col++) {
      const cell = sheet.getCell(22, col)
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFCC99' },
      }
      cell.font = { bold: true }
      cell.alignment = { vertical: 'middle', horizontal: 'center' }
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' },
      }
    }

    const headers = [
      '№',
      'Наименование',
      'Код ТНВЭД',
      'Ед.изм',
      'Количество',
      'Цена за ед $',
      'Общая сумма $',
    ]
    headers.forEach((header, i) => {
      sheet.getCell(22, i + 1).value = header
    })

    // ==== TABLE ROWS ====
    let row_index = 23
    products.forEach((product, index) => {
      sheet.getRow(row_index).values = [
        index + 1,
        product.name,
        product.tnved,
        product.unit,
        product.quantity,
        product.unitPrice,
        product.total,
      ]

      for (let col = 1; col <= 7; col++) {
        const cell = sheet.getCell(row_index, col)
        cell.border = {
          top: { style: 'thin' },
          bottom: { style: 'thin' },
          left: { style: 'thin' },
          right: { style: 'thin' },
        }
        if (col >= 3 && col <= 7) cell.alignment = { horizontal: 'center' }
        if (col === 7) cell.font = { bold: true }
      }

      row_index++
    })

    // ==== TOTALS ====
    const total_amount = products.reduce((sum, p) => sum + p.total, 0)
    const transport_cost = batch.extra_info.transportation_costs || 0
    const grand_total = total_amount + transport_cost

    row_index++
    sheet.getCell(row_index, 2).value = 'Стоимость товара:'
    sheet.getCell(row_index, 7).value = total_amount.toFixed(2)

    row_index++
    sheet.getCell(row_index, 2).value = 'Транспортные расходы:'
    sheet.getCell(row_index, 7).value = transport_cost.toFixed(1)

    row_index++
    const grand_total_row = row_index
    sheet.getCell(row_index, 2).value =
      'Общая стоимость товара на условиях поставки CIP'
    sheet.getCell(row_index, 7).value = grand_total.toFixed(1)

    for (let i = 0; i < 3; i++) {
      sheet.getCell(grand_total_row - i, 2).font = { bold: true }
      sheet.getCell(grand_total_row - i, 7).font = { bold: true }
      sheet.getCell(grand_total_row - i, 7).alignment = { horizontal: 'center' }
    }

    // ==== STAMP IMAGE ====
    try {
      const stamp_path = path.join(process.cwd(), 'assets', 'stamp.png')
      if (fs.existsSync(stamp_path)) {
        const stamp_image_id = workbook.addImage({
          filename: stamp_path,
          extension: 'png',
        })
        sheet.addImage(stamp_image_id, {
          tl: { col: 4, row: grand_total_row + 1 },
          ext: { width: 100, height: 100 },
        })
      }
    } catch (error) {
      console.error('Error adding stamp image:', error)
    }

    // ==== BLUE BORDER ====
    const last_row = grand_total_row + 8
    for (let row = 2; row <= last_row; row++) {
      sheet.getCell(row, 1).border = {
        ...sheet.getCell(row, 1).border,
        left: { style: 'thick', color: { argb: 'FF0000FF' } },
      }
      sheet.getCell(row, 7).border = {
        ...sheet.getCell(row, 7).border,
        right: { style: 'thick', color: { argb: 'FF0000FF' } },
      }
    }

    for (let col = 1; col <= 7; col++) {
      sheet.getCell(2, col).border = {
        ...sheet.getCell(2, col).border,
        top: { style: 'thick', color: { argb: 'FF0000FF' } },
      }
      sheet.getCell(last_row, col).border = {
        ...sheet.getCell(last_row, col).border,
        bottom: { style: 'thick', color: { argb: 'FF0000FF' } },
      }
    }
  }

  async addPackingListSheet(
    workbook: ExcelJS.Workbook,
    batch: any,
    products: {
      name: string
      tnved: string
      quantity: number
      netWeight: number
      grossWeight: number
    }[],
  ) {
    const sheet = workbook.addWorksheet('Packing List')

    sheet.columns = [
      { width: 5 }, // A - №
      { width: 45 }, // B - Наименование
      { width: 15 }, // C - Код ТНВЭД
      { width: 12 }, // D - Кол-во мест
      { width: 15 }, // E - Вес Нетто (кг)
      { width: 15 }, // F - Вес Брутто (кг)
      { width: 5 }, // G - Empty spacer
    ]

    const add_border_to_range = (
      startRow: number,
      startCol: number,
      endRow: number,
      endCol: number,
      borderStyle: ExcelJS.BorderStyle = 'thin',
    ) => {
      for (let row = startRow; row <= endRow; row++) {
        for (let col = startCol; col <= endCol; col++) {
          const cell = sheet.getCell(row, col)
          cell.border = {
            top: { style: borderStyle },
            left: { style: borderStyle },
            bottom: { style: borderStyle },
            right: { style: borderStyle },
          }
        }
      }
    }

    // ===== HEADER =====
    sheet.mergeCells('A2:F2')
    sheet.getCell('A2').value = 'PACKING LIST'
    sheet.getCell('A2').alignment = { horizontal: 'center', vertical: 'middle' }
    sheet.getCell('A2').font = { size: 16, bold: true }

    add_border_to_range(2, 1, 2, 6)

    sheet.getCell('A4').value = 'Invoice № :'
    sheet.getCell('A4').font = { bold: true }
    sheet.getCell('C4').value = batch.extra_info.invoice_number
    sheet.getCell('C4').font = { bold: true }

    sheet.getCell('A5').value = 'Date :'
    sheet.getCell('A5').font = { bold: true }
    sheet.getCell('C5').value = batch.extra_info.invoiced_date

    add_border_to_range(4, 1, 5, 6)

    sheet.getCell('A7').value = 'Отправитель/Sender:'
    sheet.getCell('A7').font = { bold: true }
    sheet.mergeCells('C7:F9')
    sheet.getCell('C7').value =
      'SHENZHEN SUNSHINE INTERNATIONAL LOGISTICS CO.,LTD\n' +
      'ADD:Room 1505,No.15, Niuliangian Building , minzhi road,Longhua\n' +
      'new district, Shenzhen city, China'
    sheet.getCell('C7').alignment = { wrapText: true, vertical: 'middle' }
    sheet.getCell('C7').font = { bold: true }

    add_border_to_range(7, 1, 9, 6)

    sheet.getCell('A11').value = 'Получатель/Consignee:'
    sheet.getCell('A11').font = { bold: true }
    sheet.mergeCells('C11:F13')
    sheet.getCell('C11').value =
      '"IMEKS SERVICE" LLC   (310889984)\n' +
      'Tashkent city, Shayhontoxur district, Ukchi MFY, Navoiy area, 27\n' +
      'Tel.: (+998) 974606667  (+998) 950183533'
    sheet.getCell('C11').alignment = { wrapText: true, vertical: 'middle' }
    sheet.getCell('C11').font = { bold: true }

    add_border_to_range(11, 1, 13, 6)

    sheet.getCell('A15').value = 'Способ транспортировки:'
    sheet.getCell('A15').font = { bold: true }
    sheet.getCell('C15').value = 'Авто'
    sheet.getCell('C15').font = { bold: true }
    sheet.getCell('E15').value = 'Андижан'
    sheet.getCell('E15').font = { bold: true }

    sheet.getCell('A16').value = 'Условия поставки'
    sheet.getCell('A16').font = { bold: true }
    sheet.getCell('C16').value = 'CIP Андижан'
    sheet.getCell('C16').font = { bold: true }

    add_border_to_range(15, 1, 16, 6)

    // ===== TABLE HEADER =====
    const header_row = 18
    const header_titles = [
      '№',
      'Наименование',
      'Код ТНВЭД',
      'Кол-во мест',
      'Вес Нетто (кг)',
      'Вес Брутто (кг)',
    ]

    for (let col = 1; col <= 6; col++) {
      const cell = sheet.getCell(header_row, col)
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE6E6E6' },
      }
      cell.font = { bold: true }
      cell.alignment = {
        vertical: 'middle',
        horizontal: 'center',
        wrapText: true,
      }
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' },
      }
      cell.value = header_titles[col - 1]
    }

    // ===== TABLE ROWS =====
    let row_index = header_row + 1
    products.forEach((p, i) => {
      sheet.getRow(row_index).values = [
        i + 1,
        p.name,
        p.tnved,
        p.quantity,
        p.netWeight,
        p.grossWeight,
      ]

      for (let col = 1; col <= 6; col++) {
        const cell = sheet.getCell(row_index, col)
        cell.border = {
          top: { style: 'thin' },
          bottom: { style: 'thin' },
          left: { style: 'thin' },
          right: { style: 'thin' },
        }

        if (col === 2) {
          cell.alignment = { horizontal: 'left', vertical: 'middle' }
        } else if (col >= 3) {
          cell.alignment = { horizontal: 'center' }
        }
      }

      row_index++
    })

    // ===== TOTALS =====
    const total_quantity = products.reduce((sum, p) => sum + p.quantity, 0)
    const total_net = products.reduce((sum, p) => sum + p.netWeight, 0)
    const total_gross = products.reduce((sum, p) => sum + p.grossWeight, 0)

    const totals_row = row_index
    sheet.getCell(totals_row, 2).value = 'ИТОГО'
    sheet.getCell(totals_row, 4).value = total_quantity
    sheet.getCell(totals_row, 5).value = total_net.toFixed(2)
    sheet.getCell(totals_row, 6).value = total_gross.toFixed(2)

    for (let col = 1; col <= 6; col++) {
      const cell = sheet.getCell(totals_row, col)
      cell.font = { bold: true }
      cell.border = {
        top: { style: 'thick' },
        bottom: { style: 'thick' },
        left: { style: 'thin' },
        right: { style: 'thin' },
      }

      if (col === 2) cell.alignment = { horizontal: 'left' }
      if (col >= 4) cell.alignment = { horizontal: 'center' }
    }

    // ===== STAMP IMAGE =====
    for (let i = 0; i < 8; i++) {
      row_index++
      sheet.addRow([])
    }

    try {
      const stamp_path = path.join(process.cwd(), 'assets', 'stamp.png')
      if (fs.existsSync(stamp_path)) {
        const stamp_image_id = workbook.addImage({
          filename: stamp_path,
          extension: 'png',
        })

        sheet.addImage(stamp_image_id, {
          tl: { col: 2, row: totals_row + 2 },
          ext: { width: 120, height: 120 },
        })
      }
    } catch (err) {
      console.error('Stamp image error:', err)
    }

    // ===== THICK BLUE BORDER =====
    const last_row = row_index
    for (let row = 2; row <= last_row; row++) {
      sheet.getCell(row, 1).border = {
        ...sheet.getCell(row, 1).border,
        left: { style: 'thick', color: { argb: 'FF0000FF' } },
      }
      sheet.getCell(row, 6).border = {
        ...sheet.getCell(row, 6).border,
        right: { style: 'thick', color: { argb: 'FF0000FF' } },
      }
    }

    for (let col = 1; col <= 6; col++) {
      sheet.getCell(2, col).border = {
        ...sheet.getCell(2, col).border,
        top: { style: 'thick', color: { argb: 'FF0000FF' } },
      }
      sheet.getCell(last_row, col).border = {
        ...sheet.getCell(last_row, col).border,
        bottom: { style: 'thick', color: { argb: 'FF0000FF' } },
      }
    }
  }

  async generateCombinedExcel(batch_id: string, res: Response) {
    const batch = await this.batchModel
      .findOne({ _id: batch_id })
      .populate({
        path: 'orders',
        model: 'Order',
        populate: {
          path: 'user',
          model: 'User',
        },
      })
      .exec()

    const orders = batch.orders
    const products_invoice = orders.map((order: any) => ({
      name: order.extra_info.description_of_hash,
      tnved: order.extra_info.hash_code,
      unit: order.extra_info.unit_of_hash,
      quantity: order.total_count,
      unitPrice: order.extra_info.amount_of_hash,
      total: +(order.total_count * order.extra_info.amount_of_hash).toFixed(2),
    }))

    const products_packing = orders.map((order: any) => ({
      name: order.extra_info.description_of_hash,
      tnved: order.extra_info.hash_code,
      quantity: order.total_count,
      netWeight: order.extra_info.net_weight || 0,
      grossWeight: order.extra_info.gross_weight || 0,
    }))

    const workbook = new ExcelJS.Workbook()

    // Reuse invoice sheet
    await this.addInvoiceSheet(workbook, batch, products_invoice)

    // Reuse packing list sheet
    await this.addPackingListSheet(workbook, batch, products_packing)

    // Send file
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    )
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=invoice-packing-${batch.extra_info.invoice_number}.xlsx`,
    )

    await workbook.xlsx.write(res)
    res.end()
  }
}
